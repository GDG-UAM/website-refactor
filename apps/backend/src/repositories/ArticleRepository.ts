import { Collection, ObjectId, type Filter, type Sort } from "mongodb";
import type { Article, ArticleType, ArticleStatus } from "./types";
import { escapeRegex, toSlug } from "../lib/utils";
import { generateBlurHash } from "../lib/blurhash";
import { processMarkdownSave } from "../lib/markdownImages";
import { uniqueWhileActive } from "../lib/indexes";

export type ArticleInput = {
    type: ArticleType;
    title: Record<string, string>;
    slug?: string;
    excerpt?: Record<string, string>;
    content: Record<string, string>;
    coverImage?: string;
    status: ArticleStatus;
    authors: string[];
    publishedAt?: Date | null;
};

export type ArticleSortTypes = "newest" | "oldest" | "views";

export class ArticleRepository {
    constructor(private collection: Collection<Article>) {}

    async create(input: ArticleInput, userId: string): Promise<Article> {
        const title = input.title || {};
        const sourceTitle = title["es"] || title["en"] || Object.values(title)[0] || "untitled";
        const slug = toSlug(input.slug || sourceTitle);

        // Generate BlurHash if coverImage is provided
        let coverImageBlurHash: string | undefined;
        let coverImageWidth: number | undefined;
        let coverImageHeight: number | undefined;

        if (input.coverImage) {
            const blurResult = await generateBlurHash(input.coverImage);
            if (blurResult) {
                coverImageBlurHash = blurResult.blurHash;
                coverImageWidth = blurResult.width;
                coverImageHeight = blurResult.height;
            }
        }

        // Process markdown content for each locale
        const processedContent: Record<string, string> = {};
        for (const [locale, text] of Object.entries(input.content || {})) {
            processedContent[locale] = await processMarkdownSave(text);
        }

        const now = new Date();
        const article: Article = {
            _id: new ObjectId(),
            ...input,
            content: processedContent,
            slug,
            coverImageBlurHash,
            coverImageWidth,
            coverImageHeight,
            views: 0,
            isActive: true,
            createdBy: userId,
            createdAt: now,
            updatedAt: now
        };

        if (input.status === "published" && !input.publishedAt) {
            article.publishedAt = now;
        }

        await this.collection.insertOne(article);
        return article;
    }

    async update(id: string, input: Partial<ArticleInput>): Promise<Article | null> {
        const updates: Record<string, unknown> = { ...input, updatedAt: new Date() };

        // Remove non-editable fields
        delete updates._id;
        delete updates.createdBy;
        delete updates.createdAt;
        delete updates.views;

        if (input.slug) {
            updates.slug = toSlug(input.slug);
        }

        if (input.coverImage !== undefined) {
            if (input.coverImage) {
                const blurResult = await generateBlurHash(input.coverImage);
                if (blurResult) {
                    updates.coverImageBlurHash = blurResult.blurHash;
                    updates.coverImageWidth = blurResult.width;
                    updates.coverImageHeight = blurResult.height;
                }
            } else {
                updates.coverImageBlurHash = null;
                updates.coverImageWidth = null;
                updates.coverImageHeight = null;
            }
        }

        if (input.content) {
            const processedContent: Record<string, string> = {};
            for (const [locale, text] of Object.entries(input.content)) {
                processedContent[locale] = await processMarkdownSave(text);
            }
            updates.content = processedContent;
        }

        const result = await this.collection.findOneAndUpdate({ _id: new ObjectId(id) }, { $set: updates }, { returnDocument: "after" });

        return result;
    }

    async delete(id: string): Promise<boolean> {
        const result = await this.collection.updateOne({ _id: new ObjectId(id) }, { $set: { isActive: false, updatedAt: new Date() } });
        return result.modifiedCount > 0;
    }

    async findById(id: string, options?: { includeInactive?: boolean }): Promise<Article | null> {
        const query: Filter<Article> = { _id: new ObjectId(id) };
        if (!options?.includeInactive) {
            query.isActive = true;
        }

        return await this.collection.findOne(query);
    }

    async findByIdForEdit(id: string): Promise<Article | null> {
        const article = await this.findById(id, { includeInactive: true });
        if (!article) return null;

        // Convert markdown back to edit format
        const editContent: Record<string, string> = {};
        for (const [locale, text] of Object.entries(article.content)) {
            const { processMarkdownForEdit } = await import("../lib/markdownImages");
            editContent[locale] = processMarkdownForEdit(text);
        }

        return {
            ...article,
            content: editContent
        };
    }

    async findBySlug(slug: string, type?: ArticleType | null, options?: { includeInactive?: boolean }): Promise<Article | null> {
        const query: Filter<Article> = { slug };
        if (type) query.type = type;
        if (!options?.includeInactive) {
            query.isActive = true;
        }

        return await this.collection.findOne(query);
    }

    async incrementViews(id: ObjectId): Promise<void> {
        await this.collection.updateOne({ _id: id }, { $inc: { views: 1 } });
    }

    async findForStats(): Promise<Omit<Article, "content" | "excerpt">[]> {
        return await this.collection.find({ isActive: true }, { projection: { content: 0, excerpt: 0 } }).toArray();
    }

    async setExcludeFromStats(id: string, excluded: boolean): Promise<boolean> {
        const result = await this.collection.updateOne({ _id: new ObjectId(id) }, { $set: { excludeFromStats: excluded } });
        return result.matchedCount > 0;
    }

    async list(params: {
        type?: ArticleType;
        status?: ArticleStatus;
        search?: string;
        page?: number;
        pageSize?: number;
        sort?: ArticleSortTypes;
        includeInactive?: boolean;
        /** For the public lists: without the content, nor the articles whose publication date hasn't come yet */
        forPublic?: boolean;
    }): Promise<{ items: Article[]; total: number; page: number; pageSize: number }> {
        const { type, status, search, page = 1, pageSize = 10, sort = "newest", includeInactive = false, forPublic = false } = params;

        const filter: Filter<Article> = {};
        if (!includeInactive) filter.isActive = true;
        if (type) filter.type = type;
        if (status) filter.status = status;
        if (forPublic) filter.publishedAt = { $not: { $gt: new Date() } }; // Also matches articles without a date

        if (search) {
            // Text search across title, excerpt, content locales
            // Note: MongoDB Atlas Search would be better, but for pure MongoDB we use regex on values
            const regex = new RegExp(escapeRegex(search), "i");

            filter.$or = [
                { "title.es": regex },
                { "title.en": regex },
                { "excerpt.es": regex },
                { "excerpt.en": regex },
                { "content.es": regex },
                { "content.en": regex }
            ];
        }

        const sortMap: Record<ArticleSortTypes, Sort> = {
            newest: { publishedAt: -1, createdAt: -1 },
            oldest: { publishedAt: 1, createdAt: 1 },
            views: { views: -1 }
        };

        const [total, items] = await Promise.all([
            this.collection.countDocuments(filter),
            this.collection
                .find(filter, forPublic ? { projection: { content: 0 } } : undefined)
                .sort(sortMap[sort])
                .skip((page - 1) * pageSize)
                .limit(pageSize)
                .toArray()
        ]);

        return { items, total, page, pageSize };
    }

    async createIndexes(): Promise<void> {
        await uniqueWhileActive(this.collection, { slug: 1, type: 1 }, "slug_1_type_1_isActive_1");
        await this.collection.createIndex({ status: 1, isActive: 1 });
        await this.collection.createIndex({ type: 1, isActive: 1 });
        await this.collection.createIndex({ createdBy: 1 });
        await this.collection.createIndex({ publishedAt: -1 });
    }
}

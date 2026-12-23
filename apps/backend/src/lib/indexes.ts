import type { Collection, Document } from "mongodb";

/**
 * Unique index that only counts active documents, so that the slug of something deleted (isActive: false) can be used again.
 * @param replaces - Name of the previous index, which also counted the deleted ones
 */
export async function uniqueWhileActive<T extends Document>(collection: Collection<T>, key: Record<string, 1>, replaces?: string) {
    if (replaces) await collection.dropIndex(replaces).catch(() => {}); // Already replaced
    try {
        await collection.createIndex(key, { unique: true, partialFilterExpression: { isActive: true }, name: `${Object.keys(key).join("_")}_active` });
    } catch (error) {
        // Repeated values from before the index existed: no reason to keep the server from starting
        console.error(`[Indexes] ${collection.collectionName} has repeated values of ${Object.keys(key)}:`, error);
    }
}

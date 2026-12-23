import PublicArticleGrid from "#/components/pages/article/PublicArticleGrid";
import { getArticles } from "#/lib/lists";

export default async function NewsletterIndex() {
    return <PublicArticleGrid type="newsletter" articles={await getArticles("newsletter")} />;
}

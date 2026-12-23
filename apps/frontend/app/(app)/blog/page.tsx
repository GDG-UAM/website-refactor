import PublicArticleGrid from "#/components/pages/article/PublicArticleGrid";
import { getArticles } from "#/lib/lists";

export default async function BlogIndex() {
    return <PublicArticleGrid type="blog" articles={await getArticles("blog")} />;
}

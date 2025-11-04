import type { APIRoute } from "astro"
import { getCollection } from "astro:content"
import { experimental_AstroContainer as AstroContainer } from "astro/container"
import ArticleCard from "../../components/ArticleCard.astro"

export const POST: APIRoute = async ({ request }) => {
    try {
        const formData = await request.formData()
        const query =
            formData.get("query")?.toString().toLowerCase().trim() || ""

        if (!query) {
            return new Response("", {
                status: 200,
                headers: { "Content-Type": "text/html" },
            })
        }

        const allPosts = await getCollection("blog")

        const results = allPosts.filter((post) => {
            const titleMatch = post.data.title.toLowerCase().includes(query)
            const tagsMatch = post.data.tags.some((tag) =>
                tag.toLowerCase().includes(query),
            )
            return titleMatch || tagsMatch
        })

        results.sort(
            (a, b) =>
                new Date(b.data.pubDate).getTime() -
                new Date(a.data.pubDate).getTime(),
        )

        if (results.length === 0) {
            return new Response(
                '<p class="text-center text-gray-500 py-8">No articles found matching your search.</p>',
                {
                    status: 200,
                    headers: { "Content-Type": "text/html" },
                },
            )
        }

        const container = await AstroContainer.create()
        const html = await Promise.all(
            results.map(async (article) => {
                const rendered = await container.renderToString(ArticleCard, {
                    props: { article },
                })

                return rendered
            }),
        )

        return new Response(html.join(""), {
            status: 200,
            headers: {
                "Content-Type": "text/html",
            },
        })
    } catch (error) {
        console.error("Search error:", error)
        return new Response("Search failed", {
            status: 500,
            headers: { "Content-Type": "text/html" },
        })
    }
}

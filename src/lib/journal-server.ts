import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  JOURNAL_DEMO_ENTRIES,
  type JournalEntry,
} from "@/lib/journal-data";

const fetchPublishedCached = unstable_cache(
  async (): Promise<JournalEntry[]> => {
    const dbArticles = await prisma.article.findMany({
      where: { status: "PUBLISHED" },
      include: {
        edition: true,
        pages: {
          orderBy: { pageNumber: "asc" },
          include: {
            blocks: { orderBy: { order: "asc" } },
          },
        },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    });

    if (!dbArticles || dbArticles.length === 0) {
      return JOURNAL_DEMO_ENTRIES;
    }

    return dbArticles.map((article) => ({
      id: article.id,
      slug: article.slug,
      category:
        article.edition.type === "PERSONAL" ? "personal" : "professional",
      title: article.title,
      subtitle: article.subtitle ?? undefined,
      excerpt: article.excerpt ?? undefined,
      content: article.excerpt ?? undefined,
      publishedAt: article.category ?? undefined,
      dateLabel: article.publishedAt
        ? new Date(article.publishedAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })
        : undefined,
      coverImageUrl: article.coverImageUrl ?? undefined,
      editorialPages: article.pages.map((p) => ({
        id: p.id,
        pageNumber: p.pageNumber,
        layoutKey: p.layoutKey,
        backgroundColor: p.backgroundColor ?? "#f4efe6",
        blocks: p.blocks.map((b) => ({
          id: b.id,
          type: b.type,
          order: b.order,
          content: (b.content as Record<string, any>) ?? {},
          style: (b.style as Record<string, any>) ?? {},
          positionX: b.positionX,
          positionY: b.positionY,
          width: b.width,
          height: b.height,
        })),
      })),
    }));
  },
  ["published-journal-entries"],
  { revalidate: 60, tags: ["journal"] },
);

export async function getPublishedJournalEntries(): Promise<JournalEntry[]> {
  try {
    return await fetchPublishedCached();
  } catch (err) {
    console.warn("Failed to fetch published journal entries:", err);
    return JOURNAL_DEMO_ENTRIES;
  }
}

export async function getJournalEntryBySlug(slug: string): Promise<{
  entry: JournalEntry | null;
  related: JournalEntry[];
}> {
  const all = await getPublishedJournalEntries();
  const entry =
    all.find((item) => item.slug === slug || item.id === slug) ?? null;

  if (!entry) {
    return { entry: null, related: [] };
  }

  const related = all
    .filter((item) => item.id !== entry.id && item.category === entry.category)
    .slice(0, 2);

  return { entry, related };
}
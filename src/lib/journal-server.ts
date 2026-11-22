import { prisma } from "@/lib/prisma";
import {
  JOURNAL_DEMO_ENTRIES,
  type JournalEntry,
} from "@/lib/journal-data";

export async function getPublishedJournalEntries(): Promise<JournalEntry[]> {
  try {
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

    const mapped: JournalEntry[] = dbArticles.map((article) => ({
      id: article.id,
      slug: article.slug,
      category:
        article.edition.type === "PERSONAL" ? "personal" : "professional",
      title: article.title,
      subtitle: article.subtitle ?? undefined,
      excerpt: article.excerpt ?? undefined,
      publishedAt: article.category ?? undefined,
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

    return mapped;
  } catch (err) {
    console.error("Failed to fetch published journal entries:", err);
    return JOURNAL_DEMO_ENTRIES;
  }
}
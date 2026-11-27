import { notFound } from "next/navigation";
import { getJournalEntryBySlug } from "@/lib/journal-server";
import ArticleReaderView from "@/components/journal/ArticleReaderView";

export const revalidate = 60;

export default async function JournalArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ edition?: string; spread?: string }>;
}) {
  const [{ slug }, query] = await Promise.all([
    params,
    searchParams ??
      Promise.resolve({} as { edition?: string; spread?: string }),
  ]);

  const decodedSlug = decodeURIComponent(slug);
  const { entry, related } = await getJournalEntryBySlug(decodedSlug);

  if (!entry) {
    notFound();
  }

  const returnParams = new URLSearchParams();
  returnParams.set("edition", query.edition || entry.category);
  if (query.spread !== undefined) {
    returnParams.set("spread", query.spread);
  }

  const returnHref = `/journal?${returnParams.toString()}`;

  return (
    <ArticleReaderView
      entry={entry}
      related={related}
      returnHref={returnHref}
    />
  );
}
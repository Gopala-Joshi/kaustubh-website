import Navbar from "@/components/layout/Navbar";
import JournalExperience from "@/components/journal/JournalExperience";
import { getPublishedJournalEntries } from "@/lib/journal-server";

export const dynamic = "force-dynamic";

export default async function JournalPage() {
  const entries = await getPublishedJournalEntries();

  return (
    <>
      <Navbar />
      <JournalExperience entries={entries} />
    </>
  );
}
import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/home/Hero";
import AboutOverview from "@/components/about/AboutOverview";
import ServicesOverview from "@/components/services/ServicesOverview";
import JournalExperience from "@/components/journal/JournalExperience";
import ContactPage from "@/app/contact/page";
import { getPublishedJournalEntries } from "@/lib/journal-server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const entries = await getPublishedJournalEntries();

  return (
    <>
      <Navbar />
      <Hero />
      <AboutOverview />
      <ServicesOverview />
      <JournalExperience entries={entries} embedded />
      <ContactPage />
    </>
  );
}
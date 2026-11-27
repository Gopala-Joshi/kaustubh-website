import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/home/Hero";
import AboutOverview from "@/components/about/AboutOverview";
import ServicesOverview from "@/components/services/ServicesOverview";
import JournalExperience from "@/components/journal/JournalExperience";
import ContactSection from "@/components/contact/ContactSection";
import { getPublishedJournalEntries } from "@/lib/journal-server";

export const revalidate = 60;

export default async function HomePage() {
  const entries = await getPublishedJournalEntries();

  return (
    <>
      <Navbar />
      <Hero />
      <AboutOverview />
      <ServicesOverview />
      <JournalExperience entries={entries} embedded />
      <ContactSection />
    </>
  );
}
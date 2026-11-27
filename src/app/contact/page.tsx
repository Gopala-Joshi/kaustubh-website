import Navbar from "@/components/layout/Navbar";
import ContactSection from "@/components/contact/ContactSection";

export const revalidate = 60;

export default async function ContactPage({
  searchParams,
}: {
  searchParams?: Promise<{ service?: string | string[] }>;
} = {}) {
  const params = await (searchParams ??
    Promise.resolve({} as { service?: string | string[] }));
  const initialService = Array.isArray(params?.service)
    ? params.service[0]
    : params?.service || "";

  return (
    <>
      <Navbar />
      <ContactSection initialService={initialService} />
    </>
  );
}
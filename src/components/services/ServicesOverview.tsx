import Link from "next/link";
import { getSiteContent } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export default async function ServicesOverview() {
  const { services } = await getSiteContent();

  return (
    <main className="services-page">
      <section className="services-section">
        <div className="services-topline">{services.eyebrow}</div>

        <div className="services-heading">
          <span className="services-heading-number">{services.indexLabel}</span>
          <h1>{services.heading}</h1>
        </div>

        <div className="practice-list">
          {services.items.map((area, idx) => (
            <article className="practice-row" key={`${area.number}-${idx}`}>
              <span className="practice-number">{area.number}</span>

              <h2 className="practice-name">{area.title}</h2>

              <p className="practice-description">{area.summary}</p>

              <Link
                href={`/contact?service=${encodeURIComponent(area.title)}`}
                className="practice-arrow"
                aria-label={`Enquire about ${area.title}`}
              >
                ↗
              </Link>
            </article>
          ))}
        </div>

        <div className="services-footer">
          <span>{services.bottomLeftLabel}</span>
          <span>{services.bottomRightLabel}</span>
        </div>
      </section>
    </main>
  );
}
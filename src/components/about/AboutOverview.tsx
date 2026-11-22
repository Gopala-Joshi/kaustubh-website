import { getSiteContent } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export default async function AboutOverview() {
  const { about } = await getSiteContent();

  return (
    <main className="about-page">
      <section className="about-section">
        <div className="about-topline">
          <span>{about.eyebrow}</span>
          <div className="topline-rule" />
          <span className="about-index">{about.indexLabel}</span>
        </div>

        <div className="about-content">
          <div className="about-main">
            <h1 className="about-title" style={{ whiteSpace: "pre-line" }}>
              {about.heading}
            </h1>

            <p className="about-description" style={{ whiteSpace: "pre-line" }}>
              {about.description}
            </p>
          </div>

          <aside className="about-details">
            <div className="detail-block">
              <span className="detail-label">{about.educationLabel}</span>
              <p style={{ whiteSpace: "pre-line" }}>{about.educationText}</p>
            </div>

            <div className="detail-block">
              <span className="detail-label">{about.experienceLabel}</span>
              <p style={{ whiteSpace: "pre-line" }}>{about.experienceText}</p>
            </div>
          </aside>
        </div>

        <div className="about-quote-area">
          <blockquote
            className="about-quote"
            style={{ whiteSpace: "pre-line" }}
          >
            {about.quote}
          </blockquote>

          <div className="quote-artwork" aria-hidden="true">
            <svg
              viewBox="0 0 1600 340"
              preserveAspectRatio="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="waveOne" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#c9bba7" stopOpacity=".08" />
                  <stop offset="55%" stopColor="#b7a58e" stopOpacity=".25" />
                  <stop offset="100%" stopColor="#e8dfd2" stopOpacity=".12" />
                </linearGradient>

                <linearGradient id="waveTwo" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#b9a78f" stopOpacity=".05" />
                  <stop offset="50%" stopColor="#d2c4b1" stopOpacity=".3" />
                  <stop offset="100%" stopColor="#b8a58e" stopOpacity=".12" />
                </linearGradient>
              </defs>

              <path
                d="M0 245 C190 190 270 300 470 240 S790 180 980 215 S1320 70 1600 115 L1600 340 L0 340Z"
                fill="url(#waveOne)"
              />

              <path
                d="M0 280 C220 220 320 330 570 270 S900 225 1110 190 S1400 90 1600 145 L1600 340 L0 340Z"
                fill="url(#waveTwo)"
              />

              <path
                d="M0 245 C190 190 270 300 470 240 S790 180 980 215 S1320 70 1600 115"
                fill="none"
                stroke="#b9a78f"
                strokeOpacity=".22"
                strokeWidth="1"
              />

              <path
                d="M0 280 C220 220 320 330 570 270 S900 225 1110 190 S1400 90 1600 145"
                fill="none"
                stroke="#b9a78f"
                strokeOpacity=".18"
                strokeWidth="1"
              />
            </svg>
          </div>
        </div>
      </section>
    </main>
  );
}
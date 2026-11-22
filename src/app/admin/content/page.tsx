"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  RotateCcw,
  Image as ImageIcon,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import {
  DEFAULT_SITE_CONTENT,
  type SiteContentMap,
} from "@/lib/site-content";

type SectionKey = keyof SiteContentMap;

const TABS: { key: SectionKey; label: string }[] = [
  { key: "home", label: "01 · Home" },
  { key: "about", label: "02 · About" },
  { key: "services", label: "03 · Services" },
  { key: "journal", label: "04 · Journal Intro" },
  { key: "contact", label: "05 · Contact & Footer" },
];

export default function AdminSiteContentPage() {
  const [activeTab, setActiveTab] = useState<SectionKey>("home");
  const [content, setContent] = useState<SiteContentMap | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/content", { cache: "no-store" });
        if (res.ok && active) {
          const json = await res.json();
          setContent(json.content);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function handleHeroUpload(file: File) {
    if (!content) return;
    setUploadingHero(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (res.ok && json.asset?.url) {
        setContent({
          ...content,
          home: { ...content.home, heroImageUrl: json.asset.url },
        });
      }
    } finally {
      setUploadingHero(false);
    }
  }

  async function saveCurrentSection() {
    if (!content) return;
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: activeTab,
          data: content[activeTab],
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: json.error || "Could not save changes.",
        });
        return;
      }

      setFeedback({
        type: "ok",
        text: `${TABS.find((t) => t.key === activeTab)?.label} saved & published to site.`,
      });
    } catch {
      setFeedback({ type: "err", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "10px 12px",
    fontSize: 14,
    border: "1px solid rgba(28,27,25,0.22)",
    background: "rgba(255,255,255,0.75)",
    color: "#1c1b19",
    fontFamily: "inherit",
    outline: "none",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: 10,
    letterSpacing: "0.16em",
    textTransform: "uppercase",
    color: "#6e665c",
    marginBottom: 6,
  };

  return (
    <main className="admin-dashboard">
      <header className="admin-topbar">
        <Link href="/admin" className="admin-brand">
          KC.
        </Link>

        <div className="admin-user">
          <Link href="/admin" className="admin-logout">
            <ArrowLeft size={15} />
            <span>Workspace</span>
          </Link>
        </div>
      </header>

      <section className="admin-content" style={{ maxWidth: 980 }}>
        <p className="admin-eyebrow">WEBSITE CONTENT</p>
        <h1>Editorial Copy &amp; Sections.</h1>
        <p className="admin-subtitle">
          Update text, practice descriptions, portrait photo, and contact links
          across your public pages.
        </p>

        {/* Section Tabs */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 20,
            borderBottom: "1px solid rgba(28,27,25,0.12)",
            paddingBottom: 12,
            marginBottom: 28,
          }}
        >
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab(tab.key);
                setFeedback(null);
              }}
              style={{
                background: "transparent",
                border: "none",
                borderBottom:
                  activeTab === tab.key
                    ? "1.5px solid #1c1b19"
                    : "1.5px solid transparent",
                padding: "4px 2px",
                fontSize: 11,
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                color:
                  activeTab === tab.key ? "#1c1b19" : "rgba(28,27,25,0.48)",
                cursor: "pointer",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading || !content ? (
          <Loader2 className="admin-spinner" size={24} />
        ) : (
          <div
            style={{
              background: "rgba(255,255,255,0.52)",
              border: "1px solid rgba(28,27,25,0.12)",
              padding: 28,
              display: "flex",
              flexDirection: "column",
              gap: 20,
            }}
          >
            {/* 01 · HOME */}
            {activeTab === "home" && (
              <>
                <div>
                  <label style={labelStyle}>Top Eyebrow</label>
                  <input
                    style={inputStyle}
                    value={content.home.eyebrow}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        home: { ...content.home, eyebrow: e.target.value },
                      })
                    }
                  />
                </div>

                <div>
                  <label style={labelStyle}>Main Hero Heading (Line breaks supported)</label>
                  <textarea
                    rows={2}
                    style={{
                      ...inputStyle,
                      fontFamily: '"Playfair Display", Georgia, serif',
                      fontSize: 22,
                    }}
                    value={content.home.heading}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        home: { ...content.home, heading: e.target.value },
                      })
                    }
                  />
                </div>

                <div>
                  <label style={labelStyle}>Italic Role / Subtitle</label>
                  <input
                    style={{
                      ...inputStyle,
                      fontFamily: '"Playfair Display", Georgia, serif',
                      fontStyle: "italic",
                    }}
                    value={content.home.subtitle}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        home: { ...content.home, subtitle: e.target.value },
                      })
                    }
                  />
                </div>

                <div>
                  <label style={labelStyle}>Hero Portrait Image</label>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 12,
                      alignItems: "center",
                    }}
                  >
                    <label
                      style={{
                        padding: "9px 14px",
                        background: "#1c1b19",
                        color: "#f7f5f0",
                        fontSize: 11,
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        cursor: uploadingHero ? "wait" : "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      {uploadingHero ? (
                        <Loader2 className="admin-spinner" size={14} />
                      ) : (
                        <>
                          <ImageIcon size={14} /> Upload Photo
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingHero}
                        style={{ display: "none" }}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void handleHeroUpload(file);
                          e.target.value = "";
                        }}
                      />
                    </label>

                    <input
                      style={{ ...inputStyle, flex: "1 1 280px" }}
                      placeholder="Or paste image URL (leave blank for default illustration)"
                      value={content.home.heroImageUrl}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          home: {
                            ...content.home,
                            heroImageUrl: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 16,
                  }}
                >
                  <div>
                    <label style={labelStyle}>Bottom Left Label</label>
                    <input
                      style={inputStyle}
                      value={content.home.bottomLeftLabel}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          home: {
                            ...content.home,
                            bottomLeftLabel: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Bottom Right Scroll Label</label>
                    <input
                      style={inputStyle}
                      value={content.home.scrollLabel}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          home: {
                            ...content.home,
                            scrollLabel: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </div>
              </>
            )}

            {/* 02 · ABOUT */}
            {activeTab === "about" && (
              <>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 16,
                  }}
                >
                  <div>
                    <label style={labelStyle}>Top Left Label</label>
                    <input
                      style={inputStyle}
                      value={content.about.eyebrow}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          about: { ...content.about, eyebrow: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Top Right Index</label>
                    <input
                      style={inputStyle}
                      value={content.about.indexLabel}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          about: {
                            ...content.about,
                            indexLabel: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>About Heading</label>
                  <textarea
                    rows={2}
                    style={{
                      ...inputStyle,
                      fontFamily: '"Playfair Display", Georgia, serif',
                      fontSize: 22,
                    }}
                    value={content.about.heading}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        about: { ...content.about, heading: e.target.value },
                      })
                    }
                  />
                </div>

                <div>
                  <label style={labelStyle}>Main Description</label>
                  <textarea
                    rows={3}
                    style={inputStyle}
                    value={content.about.description}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        about: {
                          ...content.about,
                          description: e.target.value,
                        },
                      })
                    }
                  />
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 16,
                  }}
                >
                  <div>
                    <label style={labelStyle}>Right Column 1 Label</label>
                    <input
                      style={inputStyle}
                      value={content.about.educationLabel}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          about: {
                            ...content.about,
                            educationLabel: e.target.value,
                          },
                        })
                      }
                    />
                    <textarea
                      rows={3}
                      style={{ ...inputStyle, marginTop: 8 }}
                      value={content.about.educationText}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          about: {
                            ...content.about,
                            educationText: e.target.value,
                          },
                        })
                      }
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>Right Column 2 Label</label>
                    <input
                      style={inputStyle}
                      value={content.about.experienceLabel}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          about: {
                            ...content.about,
                            experienceLabel: e.target.value,
                          },
                        })
                      }
                    />
                    <textarea
                      rows={3}
                      style={{ ...inputStyle, marginTop: 8 }}
                      value={content.about.experienceText}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          about: {
                            ...content.about,
                            experienceText: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Bottom Quote</label>
                  <textarea
                    rows={2}
                    style={{
                      ...inputStyle,
                      fontFamily: '"Playfair Display", Georgia, serif',
                      fontStyle: "italic",
                    }}
                    value={content.about.quote}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        about: { ...content.about, quote: e.target.value },
                      })
                    }
                  />
                </div>
              </>
            )}

            {/* 03 · SERVICES */}
            {activeTab === "services" && (
              <>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 120px 1.4fr",
                    gap: 14,
                  }}
                >
                  <div>
                    <label style={labelStyle}>Eyebrow</label>
                    <input
                      style={inputStyle}
                      value={content.services.eyebrow}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          services: {
                            ...content.services,
                            eyebrow: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Index</label>
                    <input
                      style={inputStyle}
                      value={content.services.indexLabel}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          services: {
                            ...content.services,
                            indexLabel: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Section Heading</label>
                    <input
                      style={inputStyle}
                      value={content.services.heading}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          services: {
                            ...content.services,
                            heading: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: 6,
                  }}
                >
                  <span style={labelStyle}>Practice Area Rows</span>
                  <button
                    type="button"
                    onClick={() =>
                      setContent({
                        ...content,
                        services: {
                          ...content.services,
                          items: [
                            ...content.services.items,
                            {
                              number: String(
                                content.services.items.length + 1,
                              ).padStart(2, "0"),
                              title: "New Practice Area",
                              summary: "",
                            },
                          ],
                        },
                      })
                    }
                    style={{
                      padding: "6px 10px",
                      fontSize: 10,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      border: "1px solid rgba(28,27,25,0.28)",
                      background: "#fff",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <Plus size={12} /> Add Row
                  </button>
                </div>

                <div
                  style={{ display: "flex", flexDirection: "column", gap: 12 }}
                >
                  {content.services.items.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "64px 1.1fr 1.4fr 32px",
                        gap: 10,
                        alignItems: "center",
                        padding: 12,
                        background: "#f7f5f0",
                        border: "1px solid rgba(28,27,25,0.12)",
                      }}
                    >
                      <input
                        style={inputStyle}
                        value={item.number ?? ""}
                        onChange={(e) => {
                          const next = [...content.services.items];
                          next[idx] = { ...next[idx], number: e.target.value };
                          setContent({
                            ...content,
                            services: { ...content.services, items: next },
                          });
                        }}
                      />
                      <input
                        style={inputStyle}
                        placeholder="Practice Area Title"
                        value={item.title}
                        onChange={(e) => {
                          const next = [...content.services.items];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setContent({
                            ...content,
                            services: { ...content.services, items: next },
                          });
                        }}
                      />
                      <input
                        style={inputStyle}
                        placeholder="Right-side description (replaces 'Write content here')"
                        value={item.summary}
                        onChange={(e) => {
                          const next = [...content.services.items];
                          next[idx] = { ...next[idx], summary: e.target.value };
                          setContent({
                            ...content,
                            services: { ...content.services, items: next },
                          });
                        }}
                      />
                      {content.services.items.length > 1 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setContent({
                              ...content,
                              services: {
                                ...content.services,
                                items: content.services.items.filter(
                                  (_, i) => i !== idx,
                                ),
                              },
                            })
                          }
                          style={{
                            background: "transparent",
                            border: "none",
                            color: "#9e2a2b",
                            cursor: "pointer",
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      ) : (
                        <span />
                      )}
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 16,
                  }}
                >
                  <div>
                    <label style={labelStyle}>Bottom Left Tagline</label>
                    <input
                      style={inputStyle}
                      value={content.services.bottomLeftLabel}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          services: {
                            ...content.services,
                            bottomLeftLabel: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Bottom Right Location</label>
                    <input
                      style={inputStyle}
                      value={content.services.bottomRightLabel}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          services: {
                            ...content.services,
                            bottomRightLabel: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </div>
              </>
            )}

            {/* 04 · JOURNAL INTRO */}
            {activeTab === "journal" && (
              <>
                <div>
                  <label style={labelStyle}>Journal Section Heading</label>
                  <input
                    style={{
                      ...inputStyle,
                      fontFamily: '"Playfair Display", Georgia, serif',
                      fontSize: 22,
                    }}
                    value={content.journal?.heading ?? "The Journal"}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        journal: {
                          heading: e.target.value,
                          subtitle:
                            content.journal?.subtitle ??
                            "A collection of professional and personal thoughts, ideas and perspectives.",
                          ctaLabel:
                            content.journal?.ctaLabel ?? "EXPLORE ALL ARTICLES",
                        },
                      })
                    }
                  />
                </div>
                <div>
                  <label style={labelStyle}>Journal Subtitle</label>
                  <textarea
                    rows={2}
                    style={inputStyle}
                    value={
                      content.journal?.subtitle ??
                      "A collection of professional and personal thoughts, ideas and perspectives."
                    }
                    onChange={(e) =>
                      setContent({
                        ...content,
                        journal: {
                          heading: content.journal?.heading ?? "The Journal",
                          subtitle: e.target.value,
                          ctaLabel:
                            content.journal?.ctaLabel ?? "EXPLORE ALL ARTICLES",
                        },
                      })
                    }
                  />
                </div>
                <div>
                  <label style={labelStyle}>Bottom CTA Button Label</label>
                  <input
                    style={inputStyle}
                    value={content.journal?.ctaLabel ?? "EXPLORE ALL ARTICLES"}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        journal: {
                          heading: content.journal?.heading ?? "The Journal",
                          subtitle:
                            content.journal?.subtitle ??
                            "A collection of professional and personal thoughts, ideas and perspectives.",
                          ctaLabel: e.target.value,
                        },
                      })
                    }
                  />
                </div>
              </>
            )}

            {/* 05 · CONTACT & FOOTER */}
            {activeTab === "contact" && (
              <>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 16,
                  }}
                >
                  <div>
                    <label style={labelStyle}>Eyebrow</label>
                    <input
                      style={inputStyle}
                      value={content.contact.eyebrow}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contact: {
                            ...content.contact,
                            eyebrow: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Index Label</label>
                    <input
                      style={inputStyle}
                      value={content.contact.indexLabel}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contact: {
                            ...content.contact,
                            indexLabel: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Main Contact Heading</label>
                  <textarea
                    rows={2}
                    style={{
                      ...inputStyle,
                      fontFamily: '"Playfair Display", Georgia, serif',
                      fontSize: 22,
                    }}
                    value={content.contact.heading}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        contact: {
                          ...content.contact,
                          heading: e.target.value,
                        },
                      })
                    }
                  />
                </div>

                <div>
                  <label style={labelStyle}>Intro Description</label>
                  <textarea
                    rows={2}
                    style={inputStyle}
                    value={content.contact.description}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        contact: {
                          ...content.contact,
                          description: e.target.value,
                        },
                      })
                    }
                  />
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    gap: 14,
                  }}
                >
                  <div>
                    <label style={labelStyle}>Email Address</label>
                    <input
                      type="email"
                      style={inputStyle}
                      value={content.contact.email}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contact: {
                            ...content.contact,
                            email: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Phone Number</label>
                    <input
                      style={inputStyle}
                      value={content.contact.phone}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contact: {
                            ...content.contact,
                            phone: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>WhatsApp Link</label>
                    <input
                      style={inputStyle}
                      value={content.contact.whatsappUrl}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contact: {
                            ...content.contact,
                            whatsappUrl: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    gap: 14,
                  }}
                >
                  <div>
                    <label style={labelStyle}>LinkedIn URL</label>
                    <input
                      style={inputStyle}
                      value={content.contact.linkedinUrl}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contact: {
                            ...content.contact,
                            linkedinUrl: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>X (Twitter) URL</label>
                    <input
                      style={inputStyle}
                      value={content.contact.xUrl}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contact: { ...content.contact, xUrl: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Instagram URL</label>
                    <input
                      style={inputStyle}
                      value={content.contact.instagramUrl}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contact: {
                            ...content.contact,
                            instagramUrl: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 14,
                  }}
                >
                  <div>
                    <label style={labelStyle}>Footer Left</label>
                    <input
                      style={inputStyle}
                      value={content.contact.footerLeft}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contact: {
                            ...content.contact,
                            footerLeft: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Footer Right</label>
                    <input
                      style={inputStyle}
                      value={content.contact.footerRight}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contact: {
                            ...content.contact,
                            footerRight: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </div>
              </>
            )}

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingTop: 14,
                borderTop: "1px solid rgba(28,27,25,0.12)",
              }}
            >
              <div>
                {feedback ? (
                  <span
                    style={{
                      fontSize: 13,
                      color: feedback.type === "ok" ? "#245c36" : "#9e2a2b",
                    }}
                  >
                    {feedback.text}
                  </span>
                ) : null}
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => void saveCurrentSection()}
                style={{
                  padding: "11px 22px",
                  fontSize: 11,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  border: "1px solid #1c1b19",
                  background: "#1c1b19",
                  color: "#f7f5f0",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                {saving ? (
                  <Loader2 className="admin-spinner" size={14} />
                ) : (
                  <>
                    <Check size={14} />
                    Save Section
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
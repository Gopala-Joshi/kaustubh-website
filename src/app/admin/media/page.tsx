"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Upload, Trash2, Copy, Check, Loader2 } from "lucide-react";

type MediaItem = {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  sizeBytes: number;
  createdAt: string;
};

export default function MediaLibraryPage() {
  const [assets, setAssets] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function loadMedia() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/media", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setAssets(data.assets || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadMedia();
  }, []);

  async function handleUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/admin/media", {
          method: "POST",
          body: formData,
        });
        if (res.ok) {
          const data = await res.json();
          if (data.asset) {
            setAssets((prev) => [data.asset, ...prev]);
          }
        }
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this image from Media Library?")) return;
    const res = await fetch(`/api/admin/media?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setAssets((prev) => prev.filter((a) => a.id !== id));
    }
  }

  function copyUrl(asset: MediaItem) {
    void navigator.clipboard.writeText(asset.url);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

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

      <section className="admin-content" style={{ maxWidth: 1180 }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 16,
            marginBottom: 28,
          }}
        >
          <div>
            <p className="admin-eyebrow">MEDIA LIBRARY</p>
            <h1>Photographs &amp; Covers.</h1>
            <p className="admin-subtitle" style={{ marginBottom: 0 }}>
              Upload images once and reuse them across Journal spreads and site
              sections.
            </p>
          </div>

          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "11px 18px",
              background: "#1c1b19",
              color: "#f7f5f0",
              fontSize: 11,
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              cursor: uploading ? "wait" : "pointer",
            }}
          >
            {uploading ? (
              <Loader2 className="admin-spinner" size={15} />
            ) : (
              <>
                <Upload size={15} />
                <span>Upload Images</span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={uploading}
              style={{ display: "none" }}
              onChange={(e) => {
                void handleUpload(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        </div>

        {loading ? (
          <Loader2 className="admin-spinner" size={22} />
        ) : assets.length === 0 ? (
          <div
            style={{
              padding: "56px 24px",
              border: "1px solid rgba(28,27,25,0.14)",
              textAlign: "center",
              color: "#6e665c",
            }}
          >
            No photographs uploaded yet. Click &ldquo;Upload Images&rdquo; to
            add from your device.
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
              gap: 20,
            }}
          >
            {assets.map((asset) => (
              <article
                key={asset.id}
                style={{
                  border: "1px solid rgba(28,27,25,0.14)",
                  background: "rgba(255,255,255,0.5)",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{
                    aspectRatio: "4 / 3",
                    overflow: "hidden",
                    background: "#e6dfd1",
                  }}
                >
                  <img
                    src={asset.url}
                    alt={asset.originalName}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </div>

                <div
                  style={{
                    padding: 12,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <span
                    style={{
                      fontSize: 12,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {asset.originalName}
                  </span>

                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => copyUrl(asset)}
                      title="Copy URL"
                      style={{
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        color: "#1c1b19",
                      }}
                    >
                      {copiedId === asset.id ? (
                        <Check size={14} />
                      ) : (
                        <Copy size={14} />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(asset.id)}
                      title="Delete"
                      style={{
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        color: "#9e2a2b",
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
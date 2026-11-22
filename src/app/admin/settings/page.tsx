"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Loader2 } from "lucide-react";

export default function AdminSettingsPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/me", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setName(data.admin?.name || "");
          setEmail(data.admin?.email || "");
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Update failed." });
        return;
      }
      setNewPassword("");
      setFeedback({ type: "ok", text: "Account settings saved." });
    } catch {
      setFeedback({ type: "err", text: "Network error." });
    } finally {
      setSaving(false);
    }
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

      <section className="admin-content" style={{ maxWidth: 640 }}>
        <p className="admin-eyebrow">ACCOUNT &amp; PREFERENCES</p>
        <h1>Settings.</h1>
        <p className="admin-subtitle">
          Update administrator profile details and login credentials.
        </p>

        {loading ? (
          <Loader2 className="admin-spinner" size={24} />
        ) : (
          <form
            onSubmit={handleSave}
            style={{
              background: "rgba(255,255,255,0.55)",
              border: "1px solid rgba(28,27,25,0.12)",
              padding: 28,
              display: "flex",
              flexDirection: "column",
              gap: 18,
            }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 10,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "#6e665c",
                  marginBottom: 6,
                }}
              >
                Display Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Kaustubh Chourey"
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "1px solid rgba(28,27,25,0.22)",
                  background: "#fff",
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 10,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "#6e665c",
                  marginBottom: 6,
                }}
              >
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "1px solid rgba(28,27,25,0.22)",
                  background: "#fff",
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 10,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "#6e665c",
                  marginBottom: 6,
                }}
              >
                New Password (leave blank to keep current)
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "1px solid rgba(28,27,25,0.22)",
                  background: "#fff",
                }}
              />
            </div>

            {feedback ? (
              <p
                style={{
                  fontSize: 13,
                  color: feedback.type === "ok" ? "#245c36" : "#9e2a2b",
                  margin: 0,
                }}
              >
                {feedback.text}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={saving}
              style={{
                alignSelf: "flex-end",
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
                  <Check size={14} /> Save Settings
                </>
              )}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
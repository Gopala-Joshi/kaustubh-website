"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  BookOpen,
  Image as ImageIcon,
  Settings,
  LogOut,
  Loader2,
  LockKeyhole,
} from "lucide-react";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export default function AdminPage() {
  const router = useRouter();

  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function checkSession() {
    try {
      const response = await fetch("/api/admin/me", {
        cache: "no-store",
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user || data.admin);
      }
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void checkSession();
  }, []);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }

      setUser(data.user || data.admin);
      setPassword("");
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setUser(null);
    setPassword("");
    router.refresh();
  }

  if (loading) {
    return (
      <main className="admin-screen">
        <Loader2 className="admin-spinner" size={24} />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="admin-screen">
        <section className="admin-login">
          <Link href="/" className="admin-home-link">
            <span>←</span> Back to Home
          </Link>
          <div className="admin-mark">KC.</div>
          <p className="admin-eyebrow">PRIVATE ADMINISTRATION</p>
          <h1>Welcome back.</h1>
          <p className="admin-subtitle">
            Sign in to manage your website and journal.
          </p>

          <form onSubmit={handleLogin} className="admin-form">
            <label htmlFor="admin-email">Email address</label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />

            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
            />

            {error && <p className="admin-error">{error}</p>}

            <button
              className="admin-submit"
              type="submit"
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 className="admin-spinner" size={18} />
              ) : (
                <>
                  <LockKeyhole size={16} />
                  Sign in
                </>
              )}
            </button>
          </form>

          <p className="admin-footnote">
            Authorized access only · Kaustubh Chourey
          </p>
        </section>
      </main>
    );
  }

  const sections = [
    {
      href: "/admin/content",
      title: "Website Content",
      description: "Manage your homepage, about, services and contact pages.",
      icon: LayoutDashboard,
      status: "Edit pages →",
    },
    {
      href: "/admin/journal-studio",
      title: "Journal Studio",
      description: "Create and edit professional and personal editions.",
      icon: BookOpen,
      status: "Open studio →",
    },
    {
      href: "/admin/articles",
      title: "Article Archive",
      description: "Manage articles, categories and publication status.",
      icon: FileText,
      status: "Manage entries →",
    },
    {
      href: "/admin/media",
      title: "Media Library",
      description: "Organize your photographs, covers and images.",
      icon: ImageIcon,
      status: "Open library →",
    },
    {
      href: "/admin/settings",
      title: "Settings",
      description: "Manage your account and website preferences.",
      icon: Settings,
      status: "Configure →",
    },
  ];

  return (
    <main className="admin-dashboard">
      <header className="admin-topbar">
        <Link href="/" className="admin-brand">
          KC.
        </Link>
        <div className="admin-user">
          <div>
            <strong>{user.name}</strong>
            <span>{user.role.replace("_", " ")}</span>
          </div>
          <button onClick={handleLogout} className="admin-logout">
            <LogOut size={16} />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      <section className="admin-content">
        <p className="admin-eyebrow">CONTENT MANAGEMENT</p>
        <h1>Good to see you.</h1>
        <p className="admin-subtitle">
          Your editorial workspace. Everything you need to manage your digital
          presence.
        </p>

        <div className="admin-grid">
          {sections.map((section) => {
            const Icon = section.icon;

            return (
              <Link
                href={section.href}
                className="admin-card"
                key={section.title}
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <div className="admin-card-icon">
                  <Icon size={21} strokeWidth={1.5} />
                </div>
                <h2>{section.title}</h2>
                <p>{section.description}</p>
                <span
                  className="admin-card-status"
                  style={{ color: "#1c1b19" }}
                >
                  {section.status}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <footer className="admin-footer">
        PRIVATE WORKSPACE · KAUSTUBH CHOUREY
      </footer>
    </main>
  );
}
"use client";

import { useState } from "react";

const services = [
  "Corporate & Commercial Advisory",
  "Mergers & Acquisitions",
  "Contracts & Agreements",
  "Business Structuring",
  "Regulatory & Compliance",
  "Other",
];

type ContactFormProps = {
  initialService: string;
};

export default function ContactForm({
  initialService,
}: ContactFormProps) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    service: services.includes(initialService) ? initialService : "",
    message: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setNotice("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setNotice(
          data.error || "Unable to send enquiry. Please try again."
        );
        return;
      }

      setNotice(
        "Thank you. Your enquiry has been sent and will be reviewed shortly."
      );
      setForm({
        name: "",
        email: "",
        phone: "",
        service: "",
        message: "",
      });
    } catch {
      setNotice("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="contact-field">
        <label htmlFor="contact-name">Full Name</label>
        <input
          id="contact-name"
          name="name"
          type="text"
          placeholder="Your name"
          value={form.name}
          onChange={handleChange}
          required
        />
      </div>

      <div className="contact-field">
        <label htmlFor="contact-email">Email Address</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          required
        />
      </div>

      <div className="contact-field">
        <label htmlFor="contact-phone">Phone Number</label>
        <input
          id="contact-phone"
          name="phone"
          type="tel"
          placeholder="+91"
          value={form.phone}
          onChange={handleChange}
        />
      </div>

      <div className="contact-field">
        <label htmlFor="contact-service">Service of Interest</label>
        <select
          id="contact-service"
          name="service"
          value={form.service}
          onChange={handleChange}
          required
        >
          <option value="" disabled>
            Select a practice area
          </option>

          {services.map((service) => (
            <option key={service} value={service}>
              {service}
            </option>
          ))}
        </select>
      </div>

      <div className="contact-field">
        <label htmlFor="contact-message">Your Message</label>
        <textarea
          id="contact-message"
          name="message"
          placeholder="Tell us briefly about your enquiry..."
          rows={4}
          value={form.message}
          onChange={handleChange}
          required
        />
      </div>

      <button
        className="contact-submit"
        type="submit"
        disabled={submitting}
      >
        <span>{submitting ? "Sending..." : "Send Enquiry"}</span>
        <span aria-hidden="true">↗</span>
      </button>

      {notice && (
        <p className="contact-notice" role="status">
          {notice}
        </p>
      )}

      <p className="contact-privacy">
        Your information will be treated with discretion.
      </p>
    </form>
  );
}
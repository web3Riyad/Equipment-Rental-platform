"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";

interface ToastState {
  type: "success" | "error";
  message: string;
}

const SECTION_EASE = [0.22, 1, 0.36, 1] as const;

const ContactPage = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, message: text });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      showToast("error", "Please fill in all fields before sending.");
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      showToast(
        "success",
        "Message sent! Our support team will get back to you shortly."
      );
    }, 500);
  };

  return (
    <main className="flex-1">
      {/* Toast Notification */}
      {toast && (
        <div className="toast toast-top toast-end z-50">
          <div
            role="alert"
            className={`alert shadow-lg ${
              toast.type === "success" ? "alert-success" : "alert-error"
            }`}
          >
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Header Banner */}
      <section className="relative overflow-hidden bg-[#0F172A] py-16 text-[#FFF7ED] sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-[#F97316]/15 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: SECTION_EASE }}
            className="max-w-2xl"
          >
            <div className="mb-3 inline-flex items-center gap-2">
              <span className="h-0.5 w-6 rounded-full bg-[#F97316]" />
              <span className="text-xs font-semibold tracking-[0.2em] text-[#F59E0B] uppercase">
                GET IN TOUCH
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#FFF7ED] sm:text-4xl lg:text-5xl">
              Contact Our Support Team
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Have questions about a booking, listing your equipment, or bulk
              rentals? Send us a message and we will respond promptly.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Details + Form */}
      <section className="bg-[#FFF7ED] py-16 text-[#0F172A] transition-colors sm:py-20 dark:bg-[#0B1120] dark:text-[#FFF7ED]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left: Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: SECTION_EASE }}
            className="space-y-5 lg:col-span-5"
          >
            <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
              <h2 className="text-lg font-bold text-[#0F172A] dark:text-[#FFF7ED]">
                Direct Contact Information
              </h2>
              <p className="mt-1.5 text-sm text-[#0F172A]/70 dark:text-slate-300">
                Reach us via email, phone, or visit our Dhaka support desk.
              </p>

              <ul className="mt-6 space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] text-[#F59E0B] dark:bg-[#F59E0B]/15">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <rect width="20" height="16" x="2" y="4" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </span>
                  <div>
                    <p className="font-semibold">Email</p>
                    <p className="text-[#0F172A]/70 dark:text-slate-300">
                      support@equiprent.com
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] text-[#F59E0B] dark:bg-[#F59E0B]/15">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </span>
                  <div>
                    <p className="font-semibold">Phone</p>
                    <p className="text-[#0F172A]/70 dark:text-slate-300">
                      +880 1700-000000
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] text-[#F59E0B] dark:bg-[#F59E0B]/15">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </span>
                  <div>
                    <p className="font-semibold">Office</p>
                    <p className="text-[#0F172A]/70 dark:text-slate-300">
                      Road 11, Banani, Dhaka 1213, Bangladesh
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] text-[#F59E0B] dark:bg-[#F59E0B]/15">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                  </span>
                  <div>
                    <p className="font-semibold">Support Hours</p>
                    <p className="text-[#0F172A]/70 dark:text-slate-300">
                      Sat – Thu: 9:00 AM – 8:00 PM
                    </p>
                  </div>
                </li>
              </ul>
            </div>
          </motion.div>

          {/* Right: Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2, ease: SECTION_EASE }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-5 rounded-2xl border border-[#0F172A]/10 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#0F172A]"
            >
              <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#FFF7ED]">
                Send Us a Message
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="form-control">
                  <label htmlFor="contact-name" className="label">
                    <span className="label-text font-medium">Your Name</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isSubmitting}
                    className="input input-bordered w-full focus:input-warning"
                  />
                </div>

                <div className="form-control">
                  <label htmlFor="contact-email" className="label">
                    <span className="label-text font-medium">Email Address</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isSubmitting}
                    className="input input-bordered w-full focus:input-warning"
                  />
                </div>
              </div>

              <div className="form-control">
                <label htmlFor="contact-subject" className="label">
                  <span className="label-text font-medium">Subject</span>
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  placeholder="Equipment inquiry or booking support"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  disabled={isSubmitting}
                  className="input input-bordered w-full focus:input-warning"
                />
              </div>

              <div className="form-control">
                <label htmlFor="contact-message" className="label">
                  <span className="label-text font-medium">Message</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  placeholder="Write your message here..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={isSubmitting}
                  className="textarea textarea-bordered w-full focus:textarea-warning"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-6 py-3.5 text-sm font-semibold text-[#FFF7ED] shadow-sm transition-colors hover:bg-[#F59E0B] hover:text-[#0F172A] disabled:opacity-60 sm:w-auto dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-[#F97316] dark:hover:text-[#FFF7ED]"
              >
                {isSubmitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          </motion.div>
        </div>
      </section>
    </main>
  );
};

export default ContactPage;

"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export default function InquiryForm() {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.[0]?.message || errorData.error || "Submission failed");
      }

      setStatus("success");
      setFormData({ name: "", email: "", message: "" });
    } catch (error: any) {
      setStatus("error");
      setErrorMessage(error.message);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-white/5 border border-white/10 p-8 md:p-12 relative overflow-hidden group">
      <div className="absolute top-0 left-0 w-full h-1 bg-accent-metal origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out" />
      
      <h3 className="font-headings text-2xl font-bold tracking-widest text-white mb-8 uppercase">
        Initiate Contact
      </h3>

      {status === "success" ? (
        <motion.div 
          initial={{ opacity: 0, y: 10 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="bg-accent-metal/10 border border-accent-metal/50 text-white p-6 rounded-sm text-center"
        >
          <p className="font-ui tracking-widest uppercase">
            Inquiry logged successfully. Awaiting response.
          </p>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="name" className="block font-ui text-sm text-white/50 tracking-widest uppercase">
              Identifier
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              value={formData.name}
              onChange={handleChange}
              disabled={status === "submitting"}
              className="w-full bg-black/40 border border-white/10 focus:border-accent-metal focus:ring-1 focus:ring-accent-metal px-4 py-3 font-ui text-white outline-none transition-all duration-300 disabled:opacity-50"
              placeholder="YOUR NAME"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="block font-ui text-sm text-white/50 tracking-widest uppercase">
              Comms Link
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              disabled={status === "submitting"}
              className="w-full bg-black/40 border border-white/10 focus:border-accent-metal focus:ring-1 focus:ring-accent-metal px-4 py-3 font-ui text-white outline-none transition-all duration-300 disabled:opacity-50"
              placeholder="YOUR EMAIL"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="message" className="block font-ui text-sm text-white/50 tracking-widest uppercase">
              Data Payload
            </label>
            <textarea
              id="message"
              name="message"
              required
              rows={4}
              value={formData.message}
              onChange={handleChange}
              disabled={status === "submitting"}
              className="w-full bg-black/40 border border-white/10 focus:border-accent-metal focus:ring-1 focus:ring-accent-metal px-4 py-3 font-ui text-white outline-none transition-all duration-300 disabled:opacity-50 resize-none"
              placeholder="YOUR MESSAGE"
            />
          </div>

          {status === "error" && (
            <div className="text-accent-metal font-ui text-sm uppercase tracking-wider">
              Error: {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={status === "submitting"}
            className="w-full bg-accent-metal hover:bg-white text-white hover:text-base-dark transition-all duration-300 font-headings font-bold py-4 px-8 tracking-[0.2em] text-sm uppercase disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {status === "submitting" ? "Transmitting..." : "Send Transmission"}
          </button>
        </form>
      )}
    </div>
  );
}

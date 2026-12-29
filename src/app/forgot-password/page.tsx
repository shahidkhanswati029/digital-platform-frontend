"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { motion } from "framer-motion";
import { PageHero } from "@/shared/layout/PageHero";
import { authApi } from "@/modules/auth/api";
import { LoadingButton, Modal, OverlayLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";

export default function ForgotPasswordPage() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [devLink, setDevLink] = useState("");
  const [devOpen, setDevOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorOpen, setErrorOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setDevLink("");
    setSuccessMessage("");
    try {
      const data = await authApi.forgotPassword(email);
      setSuccessMessage(data.message);
      toast.success(data.message, "Check your email");
      if (data.devResetUrl) {
        setDevLink(data.devResetUrl);
        setDevOpen(true);
      }
    } catch (err) {
      const message = userFacingError(err, "Request failed");
      setErrorMessage(message);
      setErrorOpen(true);
      toast.error(message, "Reset failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <OverlayLoader open={loading} label="Sending reset link…" />
      <PageHero
        title="Forgot password"
        subtitle="Enter your account email. We’ll send a reset link if it exists."
        eyebrow="Account"
      />
      <section className="container-page py-16 md:py-24">
        <motion.form
          onSubmit={onSubmit}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-lg border border-line bg-paper p-8"
        >
          <label className="block text-sm text-muted">
            Email
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full border border-line px-4 py-3 outline-none focus:border-brass"
              placeholder="you@company.com"
            />
          </label>
          {successMessage ? (
            <p className="mt-6 border border-brass/40 bg-mist px-4 py-3 text-sm text-ink" role="status">
              {successMessage}
            </p>
          ) : null}
          <LoadingButton
            type="submit"
            loading={loading}
            loadingLabel="Sending…"
            className="mt-6"
          >
            Send reset link
          </LoadingButton>
          <p className="mt-6 text-sm text-muted">
            <Link href="/login" className="text-brass hover:underline">
              Back to login
            </Link>
          </p>
        </motion.form>
      </section>

      <Modal
        open={devOpen}
        title="Dev reset link"
        description="SMTP delivered the request. In development a direct reset URL is also available:"
        confirmLabel="Open reset page"
        cancelLabel="Close"
        onConfirm={() => {
          if (devLink) window.location.href = devLink;
        }}
        onClose={() => setDevOpen(false)}
      >
        <p className="break-all text-xs text-brass">{devLink}</p>
      </Modal>
      <Modal
        open={errorOpen}
        title="Reset failed"
        description={errorMessage}
        confirmLabel="Try again"
        showCancel={false}
        tone="danger"
        onConfirm={() => setErrorOpen(false)}
        onClose={() => setErrorOpen(false)}
      />
    </>
  );
}

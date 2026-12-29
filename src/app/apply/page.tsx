"use client";

import { FormEvent, useState } from "react";
import { motion } from "framer-motion";
import { PageHero } from "@/shared/layout/PageHero";
import { Reveal } from "@/shared/motion/Reveal";
import { api } from "@/shared/api/client";
import { LoadingButton, Modal, OverlayLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";
import { applicationRegionLabel } from "@/shared/regions";

type ApplyPayload = {
  fullName: string;
  email: string;
  companyName: string;
  phone: string;
  regionCode: "NORTH_CENTRAL" | "SOUTH";
  yearsInBusiness: number;
  address: string;
};

export default function ApplyPage() {
  const toast = useToast();
  const [submitted, setSubmitted] = useState<{ id: string; message: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [errorOpen, setErrorOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [draft, setDraft] = useState<ApplyPayload | null>(null);
  const [formEl, setFormEl] = useState<HTMLFormElement | null>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    const payload: ApplyPayload = {
      fullName: String(data.get("fullName") || ""),
      email: String(data.get("email") || ""),
      companyName: String(data.get("companyName") || ""),
      phone: String(data.get("phone") || ""),
      regionCode: String(data.get("regionCode") || "") as "NORTH_CENTRAL" | "SOUTH",
      yearsInBusiness: Number(data.get("yearsInBusiness") || 0),
      address: String(data.get("address") || ""),
    };

    setDraft(payload);
    setFormEl(form);
    setFormError("");
    setConfirmOpen(true);
  }

  async function confirmSubmit() {
    if (!draft) return;
    setPending(true);
    try {
      const result = await api.applyMembership(draft);
      setConfirmOpen(false);
      setFormError("");
      setSubmitted({ id: result.id, message: result.message });
      setSuccessOpen(true);
      toast.success(result.message, "Application submitted");
      formEl?.reset();
    } catch (err) {
      const message = userFacingError(err, "Could not submit application");
      setConfirmOpen(false);
      setFormError(message);
      setErrorMessage(message);
      setErrorOpen(true);
      toast.error(message, "Submit failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <OverlayLoader open={pending} label="Submitting application…" />
      <PageHero
        title="Apply for membership"
        subtitle="Submit your company profile. Pay the fee when invoiced. Secretariat reviews."
        eyebrow="Membership"
      />
      <section className="container-page py-16 md:py-24">
        <Reveal className="mx-auto max-w-4xl">
          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="border border-brass/40 bg-mist p-10 text-center"
              role="status"
            >
              <h2 className="font-display text-3xl text-ink">Application received</h2>
              <p className="mt-3 text-muted">{submitted.message}</p>
              <p className="mt-2 text-xs text-muted">Reference: {submitted.id}</p>
              <button
                type="button"
                className="mt-6 text-sm text-brass hover:underline"
                onClick={() => {
                  setSubmitted(null);
                  setDraft(null);
                  setSuccessOpen(false);
                }}
              >
                Submit another application
              </button>
            </motion.div>
          ) : (
            <form onSubmit={onSubmit} className="grid gap-5 md:grid-cols-2">
              {formError ? (
                <p className="md:col-span-2 border border-red-700/30 bg-paper px-4 py-3 text-sm text-ink" role="alert">
                  {formError}
                </p>
              ) : null}
              <label className="block text-sm">
                <span className="text-muted">Full name</span>
                <input
                  required
                  name="fullName"
                  type="text"
                  placeholder="Your full name"
                  className="mt-2 w-full border border-line bg-paper px-4 py-3 outline-none transition focus:border-brass"
                />
              </label>
              <label className="block text-sm">
                <span className="text-muted">Email</span>
                <input
                  required
                  name="email"
                  type="email"
                  placeholder="you@company.com"
                  className="mt-2 w-full border border-line bg-paper px-4 py-3 outline-none transition focus:border-brass"
                />
              </label>
              <label className="block text-sm">
                <span className="text-muted">Company name</span>
                <input
                  required
                  name="companyName"
                  type="text"
                  placeholder="Legal company name"
                  className="mt-2 w-full border border-line bg-paper px-4 py-3 outline-none transition focus:border-brass"
                />
              </label>
              <label className="block text-sm">
                <span className="text-muted">Phone</span>
                <input
                  required
                  name="phone"
                  type="tel"
                  placeholder="+92 …"
                  className="mt-2 w-full border border-line bg-paper px-4 py-3 outline-none transition focus:border-brass"
                />
              </label>
              <label className="block text-sm">
                <span className="text-muted">Region</span>
                <select
                  required
                  name="regionCode"
                  className="mt-2 w-full border border-line bg-paper px-4 py-3 outline-none transition focus:border-brass"
                  defaultValue=""
                >
                  <option value="" disabled>
                    Select region
                  </option>
                  <option value="NORTH_CENTRAL">North — Sialkot</option>
                  <option value="SOUTH">South &amp; Central — Karachi</option>
                </select>
              </label>
              <label className="block text-sm">
                <span className="text-muted">Years in business</span>
                <input
                  required
                  name="yearsInBusiness"
                  type="number"
                  min={0}
                  placeholder="e.g. 8"
                  className="mt-2 w-full border border-line bg-paper px-4 py-3 outline-none transition focus:border-brass"
                />
              </label>
              <label className="block text-sm md:col-span-2">
                <span className="text-muted">Business address</span>
                <textarea
                  required
                  name="address"
                  rows={3}
                  className="mt-2 w-full border border-line bg-paper px-4 py-3 outline-none transition focus:border-brass"
                />
              </label>
              <div className="md:col-span-2">
                <LoadingButton type="submit" loading={pending} loadingLabel="Preparing…">
                  Submit application
                </LoadingButton>
                <p className="mt-3 text-sm text-muted">
                  You will receive an email confirmation after submit.
                </p>
              </div>
            </form>
          )}
        </Reveal>
      </section>

      <Modal
        open={confirmOpen}
        title="Confirm application"
        description="Submit this membership application to the secretariat? You can track it by the reference id after confirmation."
        confirmLabel="Yes, submit"
        cancelLabel="Review again"
        loading={pending}
        onConfirm={confirmSubmit}
        onClose={() => {
          if (!pending) setConfirmOpen(false);
        }}
      >
        {draft ? (
          <ul className="space-y-1 text-sm">
            <li>
              <span className="text-muted">Company:</span> {draft.companyName}
            </li>
            <li>
              <span className="text-muted">Email:</span> {draft.email}
            </li>
            <li>
              <span className="text-muted">Region:</span>{" "}
              {applicationRegionLabel(draft.regionCode)}
            </li>
          </ul>
        ) : null}
      </Modal>

      <Modal
        open={successOpen}
        title="Application received"
        description={submitted?.message}
        confirmLabel="Done"
        showCancel={false}
        tone="success"
        onConfirm={() => setSuccessOpen(false)}
        onClose={() => setSuccessOpen(false)}
      >
        {submitted ? (
          <p className="text-xs tracking-wide text-muted">Reference: {submitted.id}</p>
        ) : null}
      </Modal>

      <Modal
        open={errorOpen}
        title="Submit failed"
        description={errorMessage}
        confirmLabel="Try again"
        cancelLabel="Close"
        tone="danger"
        onConfirm={() => {
          setErrorOpen(false);
          setConfirmOpen(true);
        }}
        onClose={() => setErrorOpen(false)}
      />
    </>
  );
}

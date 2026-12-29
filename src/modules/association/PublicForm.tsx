"use client";

import { FormEvent, useState } from "react";
import { LoadingButton, Modal, OverlayLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";

type Field = {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  textarea?: boolean;
  placeholder?: string;
};

export function PublicForm({
  fields,
  submitLabel,
  confirmTitle,
  onSubmit,
}: {
  fields: Field[];
  submitLabel: string;
  confirmTitle: string;
  onSubmit: (payload: Record<string, string>) => Promise<{ id: string; message: string }>;
}) {
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [errorOpen, setErrorOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [draft, setDraft] = useState<Record<string, string> | null>(null);
  const [result, setResult] = useState<{ id: string; message: string } | null>(null);
  const [formEl, setFormEl] = useState<HTMLFormElement | null>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const payload: Record<string, string> = {};
    for (const field of fields) payload[field.name] = String(data.get(field.name) || "");
    setDraft(payload);
    setFormEl(e.currentTarget);
    setConfirmOpen(true);
  }

  async function confirm() {
    if (!draft) return;
    setPending(true);
    try {
      const res = await onSubmit(draft);
      setConfirmOpen(false);
      setResult(res);
      setSuccessOpen(true);
      toast.success(res.message, "Submitted");
      formEl?.reset();
    } catch (err) {
      const message = userFacingError(err, "Could not submit");
      setConfirmOpen(false);
      setErrorMessage(message);
      setErrorOpen(true);
      toast.error(message, "Submit failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <OverlayLoader open={pending} label="Submitting…" />
      {result ? (
        <div className="mb-6 border border-brass/40 bg-mist p-5" role="status">
          <p className="font-medium text-ink">Received</p>
          <p className="mt-1 text-sm text-muted">{result.message}</p>
          <p className="mt-2 text-xs text-muted">Reference: {result.id}</p>
        </div>
      ) : null}
      <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
        {fields.map((field) => (
          <label
            key={field.name}
            className={`block text-sm ${field.textarea ? "md:col-span-2" : ""}`}
          >
            <span className="text-muted">{field.label}</span>
            {field.textarea ? (
              <textarea
                required={field.required}
                name={field.name}
                rows={4}
                placeholder={field.placeholder}
                className="mt-2 w-full border border-line bg-paper px-4 py-3 outline-none transition focus:border-brass"
              />
            ) : (
              <input
                required={field.required}
                name={field.name}
                type={field.type || "text"}
                placeholder={field.placeholder}
                className="mt-2 w-full border border-line bg-paper px-4 py-3 outline-none transition focus:border-brass"
              />
            )}
          </label>
        ))}
        <div className="md:col-span-2">
          <LoadingButton type="submit" loading={pending}>
            {submitLabel}
          </LoadingButton>
        </div>
      </form>

      <Modal
        open={confirmOpen}
        title={confirmTitle}
        description="Please confirm before sending this to the secretariat."
        confirmLabel="Yes, submit"
        cancelLabel="Review again"
        loading={pending}
        onConfirm={confirm}
        onClose={() => {
          if (!pending) setConfirmOpen(false);
        }}
      />
      <Modal
        open={successOpen}
        title="Received"
        description={result?.message}
        confirmLabel="Done"
        showCancel={false}
        tone="success"
        onConfirm={() => setSuccessOpen(false)}
        onClose={() => setSuccessOpen(false)}
      >
        {result ? <p className="text-xs text-muted">Reference: {result.id}</p> : null}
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

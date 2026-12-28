"use client";

import Link from "next/link";
import { FormEvent, Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { PageHero } from "@/shared/layout/PageHero";
import { authApi } from "@/modules/auth/api";
import { PasswordField } from "@/modules/auth/PasswordField";
import { LoadingButton, OverlayLoader, PageLoader, useToast } from "@/shared/feedback";

function ResetPasswordForm() {
  const search = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const token = useMemo(() => search.get("token") || "", [search]);

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      toast.error("Passwords do not match", "Check fields");
      return;
    }
    setLoading(true);
    try {
      const data = await authApi.resetPassword(token, password);
      toast.success(data.message, "Password updated");
      setTimeout(() => router.push("/login"), 900);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Reset failed", "Update failed");
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <p className="mx-auto max-w-lg text-sm text-muted">
        Missing reset token. Request a new link from{" "}
        <Link href="/forgot-password" className="text-brass underline">
          forgot password
        </Link>
        .
      </p>
    );
  }

  return (
    <motion.form
      onSubmit={onSubmit}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-lg border border-line bg-paper p-8"
    >
      <OverlayLoader open={loading} label="Updating password…" />
      <PasswordField
        label="New password"
        value={password}
        onChange={setPassword}
        autoComplete="new-password"
        placeholder="At least 8 characters, letter + number"
      />
      <PasswordField
        className="mt-4"
        label="Confirm password"
        value={confirm}
        onChange={setConfirm}
        autoComplete="new-password"
      />
      <LoadingButton
        type="submit"
        loading={loading}
        loadingLabel="Updating…"
        className="mt-6"
      >
        Update password
      </LoadingButton>
    </motion.form>
  );
}

export default function ResetPasswordPage() {
  return (
    <>
      <PageHero
        title="Reset password"
        subtitle="Choose a new password for your association account."
        eyebrow="Account"
      />
      <section className="container-page py-16 md:py-24">
        <Suspense fallback={<PageLoader label="Loading reset form" />}>
          <ResetPasswordForm />
        </Suspense>
      </section>
    </>
  );
}

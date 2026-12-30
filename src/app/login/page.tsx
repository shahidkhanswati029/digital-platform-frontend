"use client";

import { SiteImage } from "@/shared/ui/SiteImage";
import { api as publicApi } from "@/shared/api/client";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { authApi } from "@/modules/auth/api";
import { defaultHomeForRole } from "@/modules/member/api";
import { PasswordField } from "@/modules/auth/PasswordField";
import { LoadingButton, Modal, OverlayLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";

export default function LoginPage() {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [nextPath, setNextPath] = useState("");
  const [errorOpen, setErrorOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [loginImage, setLoginImage] = useState("/images/hero-leather-atelier.jpg");
  const [loginAlt, setLoginAlt] = useState("Leather atelier");
  const [loginTitle, setLoginTitle] = useState("Member access");
  const [loginSubtitle, setLoginSubtitle] = useState("Portal · Payments · Technical assistance");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setNextPath(params.get("next") || "");
    publicApi
      .meta()
      .then((meta) => {
        if (meta.loginImageUrl) setLoginImage(meta.loginImageUrl);
        if (meta.loginImageAlt) setLoginAlt(meta.loginImageAlt);
        if (meta.loginTitle) setLoginTitle(meta.loginTitle);
        if (meta.loginSubtitle) setLoginSubtitle(meta.loginSubtitle);
      })
      .catch(() => undefined);
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await authApi.login(email, password);
      toast.success(`Welcome, ${data.user.fullName}`, "Signed in");
      const safeNext =
        nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "";
      const destination = safeNext || defaultHomeForRole(data.user);
      router.push(destination);
      router.refresh();
    } catch (err) {
      const message = userFacingError(err, "Login failed");
      setErrorMessage(message);
      setErrorOpen(true);
      toast.error(message, "Sign in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-[100svh] bg-brand-ink lg:grid-cols-2">
      <OverlayLoader open={loading} label="Signing in…" />
      <div className="relative hidden min-h-[40vh] lg:block lg:min-h-full">
        <SiteImage
          src={loginImage}
          alt={loginAlt}
          fill
          className="object-cover"
          priority
          sizes="50vw"
        />
        <div className="absolute inset-0 bg-brand-ink/55" />
        <div className="absolute inset-x-0 bottom-0 p-12">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="hero-copy font-display text-4xl"
          >
            {loginTitle}
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mt-3 text-brass-soft"
          >
            {loginSubtitle}
          </motion.p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-24 lg:px-12">
        <motion.form
          onSubmit={onSubmit}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md border border-white/10 bg-paper p-8 shadow-[0_30px_80px_rgba(0,0,0,0.35)]"
        >
          <p className="font-display text-3xl text-ink">Sign in</p>
          <label className="mt-8 block text-sm text-muted">
            Email
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="member@company.com"
              autoComplete="email"
              className="mt-2 w-full border border-line px-4 py-3 outline-none transition focus:border-brass"
            />
          </label>
          <PasswordField
            className="mt-5"
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
          />
          <LoadingButton
            type="submit"
            loading={loading}
            loadingLabel="Signing in…"
            fullWidth
            className="mt-8"
          >
            Login
          </LoadingButton>
          <p className="mt-6 text-sm text-muted">
            Approved but no password yet? Use{" "}
            <Link href="/forgot-password" className="text-brass hover:underline">
              Forgot password
            </Link>{" "}
            with your application email, or open the set-password link from your approval email.
          </p>
          <p className="mt-3 text-sm text-muted">
            <Link href="/apply" className="text-brass hover:underline">
              Apply for membership
            </Link>
          </p>
        </motion.form>
      </div>
      <Modal
        open={errorOpen}
        title="Sign in failed"
        description={errorMessage}
        confirmLabel="Try again"
        showCancel={false}
        tone="danger"
        onConfirm={() => setErrorOpen(false)}
        onClose={() => setErrorOpen(false)}
      />
    </div>
  );
}

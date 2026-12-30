"use client";

import { FormEvent, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { memberApi } from "@/modules/member/api";
import { PasswordField } from "@/modules/auth/PasswordField";
import { AdminPageIntro, EmptyState } from "@/modules/admin/ui";
import { LoadingButton, Modal, OverlayLoader, PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";

export default function MemberProfilePage() {
  const toast = useToast();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const profile = await memberApi.profile();
        if (!alive) return;
        setFullName(profile.fullName);
        setEmail(profile.email);
        setRole(profile.role);
      } catch (err) {
        toast.error(userFacingError(err, "Failed to load profile"));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [toast]);

  async function onSaveProfile(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await memberApi.updateProfile({ fullName });
      setFullName(updated.fullName);
      toast.success("Profile updated", "Saved");
    } catch (err) {
      toast.error(userFacingError(err, "Save failed"));
    } finally {
      setSaving(false);
    }
  }

  async function onChangePassword() {
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match", "Check fields");
      return;
    }
    setPasswordBusy(true);
    try {
      const result = await memberApi.changePassword({ currentPassword, newPassword });
      toast.success(result.message, "Password updated");
      setPasswordOpen(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(userFacingError(err, "Password update failed"));
    } finally {
      setPasswordBusy(false);
    }
  }

  if (loading) return <PageLoader label="Loading profile" />;
  if (!email) return <EmptyState message="Profile unavailable." />;

  return (
    <div>
      <OverlayLoader open={saving || passwordBusy} label="Updating account…" />
      <AdminPageIntro
        eyebrow="Account"
        title="Profile"
        subtitle="Update your display name or change your portal password."
      />

      <motion.form
        onSubmit={onSaveProfile}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-xl space-y-5 border border-line bg-paper p-6 md:p-8"
      >
        <label className="block text-sm text-muted">
          Full name
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-2 w-full border border-line px-4 py-3 outline-none focus:border-brass"
          />
        </label>
        <label className="block text-sm text-muted">
          Email
          <input
            value={email}
            disabled
            className="mt-2 w-full border border-line bg-mist/50 px-4 py-3 text-muted"
          />
        </label>
        <p className="text-xs tracking-wide text-brass">Role · {role}</p>
        <div className="flex flex-wrap gap-3">
          <LoadingButton type="submit" loading={saving} loadingLabel="Saving…">
            Save profile
          </LoadingButton>
          <LoadingButton
            type="button"
            variant="ghost"
            onClick={() => setPasswordOpen(true)}
          >
            Change password
          </LoadingButton>
        </div>
      </motion.form>

      <Modal
        open={passwordOpen}
        title="Change password"
        description="Enter your current password, then choose a new one (8+ characters, letter + number)."
        confirmLabel="Update password"
        loading={passwordBusy}
        onConfirm={onChangePassword}
        onClose={() => {
          if (!passwordBusy) setPasswordOpen(false);
        }}
      >
        <div className="space-y-4">
          <PasswordField
            label="Current password"
            value={currentPassword}
            onChange={setCurrentPassword}
            autoComplete="current-password"
          />
          <PasswordField
            label="New password"
            value={newPassword}
            onChange={setNewPassword}
            autoComplete="new-password"
          />
          <PasswordField
            label="Confirm new password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            autoComplete="new-password"
          />
        </div>
      </Modal>
    </div>
  );
}

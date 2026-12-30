"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  adminApi,
  type MembershipApplication,
} from "@/modules/admin/api";
import { AdminPageIntro, EmptyState, StatusPill } from "@/modules/admin/ui";
import { AdminFilterField, AdminFilters, adminFilterControlClass } from "@/modules/admin/AdminFilters";
import { LoadingButton, Modal, OverlayLoader, PageLoader, useToast } from "@/shared/feedback";
import { Pagination, type PaginationMeta } from "@/shared/ui/Pagination";
import { applicationRegionLabel } from "@/shared/regions";
import { userFacingError } from "@/shared/api/request";

const FILTERS = [
  { value: "", label: "All" },
  { value: "SUBMITTED", label: "Submitted" },
  { value: "UNDER_REVIEW", label: "Under review" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
] as const;

export default function AdminApplicationsPage() {
  const toast = useToast();
  const [filter, setFilter] = useState("");
  const [region, setRegion] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<MembershipApplication[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<MembershipApplication | null>(null);
  const [nextStatus, setNextStatus] = useState<MembershipApplication["status"] | "">("");
  const [notes, setNotes] = useState("");
  const [inviteUrl, setInviteUrl] = useState("");
  const [errorOpen, setErrorOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const showError = useCallback(
    (err: unknown, fallback: string) => {
      const message = userFacingError(err, fallback);
      setErrorMessage(message);
      setErrorOpen(true);
      toast.error(message, fallback);
    },
    [toast]
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await adminApi.applications({
        status: filter || undefined,
        region: region || undefined,
        q: q.trim() || undefined,
        page,
        limit: 10,
      });
      setRows(result.data);
      setMeta(result.meta);
    } catch (err) {
      showError(err, "Failed to load applications");
    } finally {
      setLoading(false);
    }
  }, [filter, region, q, page, showError]);

  useEffect(() => {
    load();
  }, [load]);

  function openReview(app: MembershipApplication) {
    setSelected(app);
    setNextStatus(app.status);
    setNotes(app.notes || "");
    setInviteUrl("");
  }

  async function saveReview() {
    if (!selected || !nextStatus) return;
    setBusy(true);
    try {
      const result = await adminApi.updateApplication(selected.id, {
        status: nextStatus,
        notes,
      });
      toast.success(`${selected.companyName} marked ${nextStatus.replaceAll("_", " ")}`);
      if (result.invite) {
        if (result.invite.sent === false) {
          showError(new Error(result.invite.message), "Invite email not sent");
        } else {
          toast.success(result.invite.message, "Member invite sent");
        }
        if (result.invite.setPasswordUrl) setInviteUrl(result.invite.setPasswordUrl);
      }
      if (!result.invite?.setPasswordUrl) setSelected(null);
      await load();
    } catch (err) {
      showError(err, "Update failed");
    } finally {
      setBusy(false);
    }
  }

  async function sendInvite(app: MembershipApplication) {
    setBusy(true);
    try {
      const invite = await adminApi.resendInvite(app.id);
      if (invite.sent === false) {
        showError(new Error(invite.message), "Invite email not sent");
      } else {
        toast.success(invite.message, "Invite sent");
      }
      if (invite.setPasswordUrl) {
        setSelected(app);
        setInviteUrl(invite.setPasswordUrl);
      }
    } catch (err) {
      showError(err, "Invite failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <OverlayLoader open={busy} label="Updating…" />
      <AdminPageIntro
        eyebrow="Membership"
        title="Applications queue"
        subtitle="Review intake from the public apply form. Approving creates a member login and emails a set-password link."
      />

      <AdminFilters>
        <AdminFilterField label="Search">
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Company, name, email, phone"
            className={adminFilterControlClass}
          />
        </AdminFilterField>
        <AdminFilterField label="Status">
          <select
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(1);
            }}
            className={adminFilterControlClass}
          >
            {FILTERS.map((item) => (
              <option key={item.label} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </AdminFilterField>
        <AdminFilterField label="Region">
          <select
            value={region}
            onChange={(e) => {
              setRegion(e.target.value);
              setPage(1);
            }}
            className={adminFilterControlClass}
          >
            <option value="">All regions</option>
            <option value="NORTH_CENTRAL">North — Sialkot</option>
            <option value="SOUTH">South & Central — Karachi</option>
          </select>
        </AdminFilterField>
      </AdminFilters>

      <div className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((item) => {
          const active = filter === item.value;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setFilter(item.value);
                setPage(1);
              }}
              className={`rounded-[2px] border px-3 py-2 text-xs tracking-wide transition ${
                active
                  ? "border-brass bg-brass/15 text-ink"
                  : "border-line bg-paper text-muted hover:border-brass/40"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <PageLoader label="Loading applications" />
      ) : rows.length === 0 ? (
        <EmptyState message="No applications in this filter." />
      ) : (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {rows.map((app, i) => (
              <motion.article
                key={app.id}
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ delay: Math.min(i, 8) * 0.04, duration: 0.4 }}
                whileHover={{ y: -2 }}
                className="border border-line bg-paper p-5"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="font-display text-2xl text-ink">{app.companyName}</h2>
                      <StatusPill status={app.status} />
                    </div>
                    <p className="mt-2 text-sm text-muted">
                      {app.fullName} · {app.email} · {app.phone}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {applicationRegionLabel(app.regionCode)} ·{" "}
                      {app.yearsInBusiness} years · {app.address}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {app.status === "APPROVED" ? (
                      <LoadingButton
                        type="button"
                        variant="ghost"
                        onClick={() => sendInvite(app)}
                      >
                        Send login invite
                      </LoadingButton>
                    ) : null}
                    <LoadingButton type="button" onClick={() => openReview(app)}>
                      Review
                    </LoadingButton>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
          {meta ? <Pagination meta={meta} onPageChange={setPage} /> : null}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        title={inviteUrl ? "Set-password link" : "Review application"}
        description={
          inviteUrl
            ? "This development link was also emailed. Share it with the member if needed."
            : selected
              ? `${selected.companyName} — ${selected.fullName}`
              : undefined
        }
        confirmLabel={inviteUrl ? "Done" : "Save decision"}
        showCancel={!inviteUrl}
        loading={busy}
        onConfirm={() => {
          if (inviteUrl) {
            setSelected(null);
            setInviteUrl("");
            return;
          }
          saveReview();
        }}
        onClose={() => {
          if (!busy) {
            setSelected(null);
            setInviteUrl("");
          }
        }}
      >
        {inviteUrl ? (
          <p className="break-all text-xs text-brass">{inviteUrl}</p>
        ) : (
          <>
            <label className="block text-sm text-muted">
              Status
              <select
                value={nextStatus}
                onChange={(e) =>
                  setNextStatus(e.target.value as MembershipApplication["status"])
                }
                className="mt-2 w-full border border-line bg-paper px-3 py-2.5 text-ink outline-none focus:border-brass"
              >
                <option value="SUBMITTED">Submitted</option>
                <option value="UNDER_REVIEW">Under review</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </label>
            <label className="mt-4 block text-sm text-muted">
              Internal notes
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="mt-2 w-full border border-line bg-paper px-3 py-2.5 text-ink outline-none focus:border-brass"
              />
            </label>
          </>
        )}
      </Modal>

      <Modal
        open={errorOpen}
        title="Could not complete that action"
        description={errorMessage}
        confirmLabel="Close"
        showCancel={false}
        tone="danger"
        onConfirm={() => setErrorOpen(false)}
        onClose={() => setErrorOpen(false)}
      />
    </div>
  );
}

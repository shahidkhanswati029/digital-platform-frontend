"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { adminApi } from "@/modules/admin/api";
import { AdminPageIntro, EmptyState, StatusPill } from "@/modules/admin/ui";
import { AdminFilterField, AdminFilters, adminFilterControlClass } from "@/modules/admin/AdminFilters";
import { LoadingButton, Modal, OverlayLoader, PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";
import { Pagination, type PaginationMeta } from "@/shared/ui/Pagination";

type UserRow = {
  id: string;
  fullName: string;
  email: string;
  role: string;
  status: string;
  lastLoginAt?: string | null;
};

const emptyForm = {
  fullName: "",
  email: "",
  role: "MEMBER",
  status: "ACTIVE",
  password: "",
  sendInvite: true,
};

export default function AdminUsersPage() {
  const toast = useToast();
  const [rows, setRows] = useState<UserRow[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<UserRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<UserRow | null>(null);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await adminApi.users({
        page,
        limit: 12,
        q: q.trim() || undefined,
        role: role || undefined,
        status: status || undefined,
      });
      setRows(result.data as UserRow[]);
      setMeta(result.meta);
    } catch (err) {
      toast.error(userFacingError(err, "Failed to load users"));
    } finally {
      setLoading(false);
    }
  }, [page, q, role, status, toast]);

  useEffect(() => {
    load();
  }, [load]);

  async function onSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const password = form.password.trim();
      if (editing) {
        await adminApi.updateUser(editing.id, {
          fullName: form.fullName,
          email: form.email,
          role: form.role,
          status: form.status,
          ...(password ? { password } : {}),
        });
        toast.success("User updated", "Users");
      } else {
        const created = await adminApi.createUser({
          fullName: form.fullName,
          email: form.email,
          role: form.role,
          status: form.status,
          sendInvite: form.sendInvite,
          ...(password ? { password } : {}),
        });
        toast.success(created.invite?.message || "User created", "Users");
      }
      setCreating(false);
      setEditing(null);
      await load();
    } catch (err) {
      toast.error(userFacingError(err, "Save failed"));
    } finally {
      setSaving(false);
    }
  }

  async function onInvite(id: string) {
    setSaving(true);
    try {
      const result = await adminApi.inviteUser(id);
      if (result.sent === false) toast.error(result.message || "Invite email failed");
      else toast.success(result.message || "Set-password email sent", "Users");
    } catch (err) {
      toast.error(userFacingError(err, "Invite failed"));
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!confirmDelete) return;
    setSaving(true);
    try {
      await adminApi.deleteUser(confirmDelete.id);
      toast.success("User deleted", "Users");
      setConfirmDelete(null);
      await load();
    } catch (err) {
      toast.error(userFacingError(err, "Delete failed"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <OverlayLoader open={saving} label="Saving user…" />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <AdminPageIntro
          eyebrow="Operations"
          title="Users"
          subtitle="Create, edit, set passwords, deactivate, invite, and delete portal accounts."
        />
        <button
          type="button"
          onClick={() => {
            setForm(emptyForm);
            setCreating(true);
            setEditing(null);
          }}
          className="rounded-[2px] border border-ink bg-ink px-4 py-2.5 text-xs tracking-wide text-paper"
        >
          Add user
        </button>
      </div>
      <AdminFilters>
        <AdminFilterField label="Search">
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} className={adminFilterControlClass} placeholder="Name or email" />
        </AdminFilterField>
        <AdminFilterField label="Role">
          <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} className={adminFilterControlClass}>
            <option value="">All roles</option>
            <option value="ADMIN">Admin</option>
            <option value="SECRETARIAT">Secretariat</option>
            <option value="MEMBER">Member</option>
            <option value="EXECUTIVE">Executive</option>
            <option value="OFFICE_BEARER">Office bearer</option>
          </select>
        </AdminFilterField>
        <AdminFilterField label="Status">
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={adminFilterControlClass}>
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="PENDING">Pending</option>
          </select>
        </AdminFilterField>
      </AdminFilters>
      {loading ? <PageLoader label="Loading users" /> : null}
      {!loading && rows.length === 0 ? <EmptyState message="No users match these filters." /> : null}
      {!loading && rows.length > 0 ? (
        <div className="overflow-x-auto border border-line bg-paper">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-mist text-xs tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-line">
                  <td className="px-4 py-3">{row.fullName}</td>
                  <td className="px-4 py-3">{row.email}</td>
                  <td className="px-4 py-3"><StatusPill status={row.role} /></td>
                  <td className="px-4 py-3"><StatusPill status={row.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-3">
                      <button type="button" className="text-brass hover:underline" onClick={() => { setEditing(row); setCreating(false); setForm({ fullName: row.fullName, email: row.email, role: row.role, status: row.status, password: "", sendInvite: false }); }}>Edit</button>
                      <button type="button" className="text-brass hover:underline" onClick={() => onInvite(row.id)}>Send reset</button>
                      <button type="button" className="text-red-800 hover:underline" onClick={() => setConfirmDelete(row)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {meta ? <Pagination meta={meta} onPageChange={setPage} /> : null}

      <Modal
        open={creating || Boolean(editing)}
        title={editing ? "Edit user" : "Add user"}
        confirmLabel="Save"
        loading={saving}
        onConfirm={() => (document.getElementById("user-form") as HTMLFormElement | null)?.requestSubmit()}
        onClose={() => { setCreating(false); setEditing(null); }}
      >
        <form id="user-form" onSubmit={onSave} className="space-y-4">
          <label className="block text-sm text-muted">Full name<input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="mt-2 w-full border border-line px-4 py-3" /></label>
          <label className="block text-sm text-muted">Email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-2 w-full border border-line px-4 py-3" /></label>
          <label className="block text-sm text-muted">Role
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="mt-2 w-full border border-line bg-paper px-4 py-3">
              <option value="MEMBER">Member</option>
              <option value="EXECUTIVE">Executive</option>
              <option value="OFFICE_BEARER">Office bearer</option>
              <option value="SECRETARIAT">Secretariat</option>
              <option value="ADMIN">Admin</option>
            </select>
          </label>
          <label className="block text-sm text-muted">Status
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="mt-2 w-full border border-line bg-paper px-4 py-3">
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="PENDING">Pending</option>
            </select>
          </label>
          <label className="block text-sm text-muted">
            {editing ? "New password (optional)" : "Password (optional)"}
            <input
              type="password"
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder={editing ? "Leave blank to keep the current password" : "Leave blank to send a set-password email"}
              className="mt-2 w-full border border-line px-4 py-3"
            />
          </label>
          {!editing ? (
            <label className="flex items-center gap-2 text-sm text-muted">
              <input type="checkbox" checked={form.sendInvite} onChange={(e) => setForm({ ...form, sendInvite: e.target.checked })} />
              Send set-password email
            </label>
          ) : null}
          <LoadingButton type="submit" loading={saving} className="hidden">Save</LoadingButton>
        </form>
      </Modal>

      <Modal
        open={Boolean(confirmDelete)}
        title="Delete user"
        description="This removes the account from the portal. Linked leadership seats stay in place without a login."
        confirmLabel="Delete"
        tone="danger"
        loading={saving}
        onConfirm={onDelete}
        onClose={() => setConfirmDelete(null)}
      />
    </div>
  );
}

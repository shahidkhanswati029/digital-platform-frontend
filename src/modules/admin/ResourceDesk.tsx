"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { adminApi } from "@/modules/admin/api";
import { MediaField } from "@/modules/admin/MediaField";
import type { ResourceConfig } from "@/modules/admin/resources";
import { AdminPageIntro, EmptyState, StatusPill } from "@/modules/admin/ui";
import { AdminFilterField, AdminFilters, adminFilterControlClass } from "@/modules/admin/AdminFilters";
import { LoadingButton, Modal, OverlayLoader, PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";
import { Pagination, type PaginationMeta } from "@/shared/ui/Pagination";

type Row = Record<string, unknown> & { id: string };

function displayValue(value: unknown) {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (value == null || value === "") return "—";
  return String(value);
}

function inputValue(value: unknown, type?: string) {
  if (value == null) return type === "checkbox" ? false : "";
  if (type === "checkbox") return Boolean(value);
  if ((type === "date" || type === "datetime") && value) {
    const date = new Date(String(value));
    if (Number.isNaN(date.getTime())) return "";
    return type === "date" ? date.toISOString().slice(0, 10) : date.toISOString().slice(0, 16);
  }
  return String(value);
}

export function ResourceDesk({ config }: { config: ResourceConfig }) {
  const toast = useToast();
  const [rows, setRows] = useState<Row[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [published, setPublished] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [confirmDelete, setConfirmDelete] = useState<Row | null>(null);

  const canPublish = config.fields.some((field) => field.name === "published");

  const blank = useMemo(() => {
    const next: Record<string, unknown> = {};
    for (const field of config.fields) {
      next[field.name] = field.type === "checkbox" ? field.name !== "published" && field.name !== "isActive" && field.name !== "isPublic" && field.name !== "isPrimary" ? false : true : "";
    }
    return next;
  }, [config.fields]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await adminApi.content(config.resource, {
        page,
        limit: 20,
        q: q.trim() || undefined,
        published: published || undefined,
      });
      setRows(result.data as Row[]);
      setMeta(result.meta);
    } catch (err) {
      toast.error(userFacingError(err, "Failed to load records"));
    } finally {
      setLoading(false);
    }
  }, [config.resource, page, q, published, toast]);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate() {
    setForm(blank);
    setCreating(true);
    setEditing(null);
  }

  function openEdit(row: Row) {
    const next: Record<string, unknown> = {};
    for (const field of config.fields) next[field.name] = row[field.name];
    setForm(next);
    setEditing(row);
    setCreating(false);
  }

  async function onSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await adminApi.updateContent(config.resource, editing.id, form);
        toast.success("Record updated", config.title);
      } else {
        await adminApi.createContent(config.resource, form);
        toast.success("Record created", config.title);
      }
      setEditing(null);
      setCreating(false);
      await load();
    } catch (err) {
      toast.error(userFacingError(err, "Save failed"));
    } finally {
      setSaving(false);
    }
  }

  async function onTogglePublished(row: Row) {
    setSaving(true);
    try {
      const next = !Boolean(row.published);
      await adminApi.updateContent(config.resource, row.id, { published: next });
      toast.success(next ? "Record published" : "Record unpublished", config.title);
      await load();
    } catch (err) {
      toast.error(userFacingError(err, "Publish update failed"));
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!confirmDelete) return;
    setSaving(true);
    try {
      await adminApi.deleteContent(config.resource, confirmDelete.id);
      toast.success("Record deleted", config.title);
      setConfirmDelete(null);
      await load();
    } catch (err) {
      toast.error(userFacingError(err, "Delete failed"));
    } finally {
      setSaving(false);
    }
  }

  const open = creating || Boolean(editing);

  return (
    <div>
      <OverlayLoader open={saving} label="Saving…" />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <AdminPageIntro eyebrow={config.eyebrow} title={config.title} subtitle={config.subtitle} />
        <button
          type="button"
          onClick={openCreate}
          className="rounded-[2px] border border-ink bg-ink px-4 py-2.5 text-xs tracking-wide text-paper transition hover:bg-leather"
        >
          Add record
        </button>
      </div>

      <AdminFilters>
        <AdminFilterField label="Search">
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder={config.searchPlaceholder}
            className={adminFilterControlClass}
          />
        </AdminFilterField>
        {canPublish ? (
          <AdminFilterField label="Visibility">
            <select
              value={published}
              onChange={(e) => {
                setPublished(e.target.value);
                setPage(1);
              }}
              className={adminFilterControlClass}
            >
              <option value="">All records</option>
              <option value="true">Published</option>
              <option value="false">Unpublished</option>
            </select>
          </AdminFilterField>
        ) : null}
      </AdminFilters>

      {loading ? <PageLoader label={`Loading ${config.title.toLowerCase()}`} /> : null}
      {!loading && rows.length === 0 ? (
        <EmptyState message={q || published ? "No records match this search." : "No records yet."} />
      ) : null}

      {!loading && rows.length > 0 ? (
        <div className="overflow-x-auto border border-line bg-paper">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-mist text-xs tracking-wide text-muted">
              <tr>
                {config.columns.map((column) => (
                  <th key={column.key} className="px-4 py-3">
                    {column.label}
                  </th>
                ))}
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-line">
                  {config.columns.map((column) => (
                    <td key={column.key} className="px-4 py-3">
                      {column.key === "published" ? (
                        <StatusPill status={row.published ? "Published" : "Unpublished"} />
                      ) : column.key === "status" ? (
                        <StatusPill status={displayValue(row[column.key])} />
                      ) : (
                        displayValue(row[column.key])
                      )}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-3">
                      <button type="button" className="text-brass hover:underline" onClick={() => openEdit(row)}>
                        Edit
                      </button>
                      {canPublish ? (
                        <button type="button" className="text-brass hover:underline" onClick={() => onTogglePublished(row)}>
                          {row.published ? "Unpublish" : "Publish"}
                        </button>
                      ) : null}
                      <button type="button" className="text-red-800 hover:underline" onClick={() => setConfirmDelete(row)}>
                        Delete
                      </button>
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
        open={open}
        title={editing ? `Edit ${config.title}` : `Add ${config.title}`}
        confirmLabel="Save"
        loading={saving}
        onConfirm={() => {
          const formEl = document.getElementById("resource-form") as HTMLFormElement | null;
          formEl?.requestSubmit();
        }}
        onClose={() => {
          setEditing(null);
          setCreating(false);
        }}
      >
        <form id="resource-form" onSubmit={onSave} className="max-h-[60vh] space-y-4 overflow-y-auto pr-1">
          {config.fields.map((field) => {
            const value = form[field.name];
            if (field.type === "image" || field.type === "file") {
              return (
                <MediaField
                  key={field.name}
                  label={field.label}
                  accept={field.type === "file" ? "file" : "image"}
                  value={String(value || "")}
                  onChange={(url) => setForm((current) => ({ ...current, [field.name]: url }))}
                />
              );
            }
            if (field.type === "checkbox") {
              return (
                <label key={field.name} className="flex items-center gap-2 text-sm text-muted">
                  <input
                    type="checkbox"
                    checked={Boolean(value)}
                    onChange={(e) => setForm((current) => ({ ...current, [field.name]: e.target.checked }))}
                  />
                  {field.label}
                </label>
              );
            }
            if (field.type === "textarea") {
              return (
                <label key={field.name} className="block text-sm text-muted">
                  {field.label}
                  <textarea
                    required={field.required}
                    rows={4}
                    value={String(inputValue(value))}
                    onChange={(e) => setForm((current) => ({ ...current, [field.name]: e.target.value }))}
                    className="mt-2 w-full border border-line px-4 py-3 outline-none focus:border-brass"
                  />
                </label>
              );
            }
            if (field.type === "select") {
              return (
                <label key={field.name} className="block text-sm text-muted">
                  {field.label}
                  <select
                    value={String(inputValue(value))}
                    onChange={(e) => setForm((current) => ({ ...current, [field.name]: e.target.value }))}
                    className="mt-2 w-full border border-line bg-paper px-4 py-3 outline-none focus:border-brass"
                  >
                    {(field.options || []).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              );
            }
            return (
              <label key={field.name} className="block text-sm text-muted">
                {field.label}
                <input
                  required={field.required}
                  type={field.type === "number" ? "number" : field.type === "date" ? "date" : field.type === "datetime" ? "datetime-local" : "text"}
                  value={String(inputValue(value, field.type))}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      [field.name]: field.type === "number" ? Number(e.target.value || 0) : e.target.value,
                    }))
                  }
                  className="mt-2 w-full border border-line px-4 py-3 outline-none focus:border-brass"
                />
              </label>
            );
          })}
          <LoadingButton type="submit" loading={saving} className="hidden">
            Save
          </LoadingButton>
        </form>
      </Modal>

      <Modal
        open={Boolean(confirmDelete)}
        title="Delete record"
        description="This removes the record from the admin console and the public site."
        confirmLabel="Delete"
        tone="danger"
        loading={saving}
        onConfirm={onDelete}
        onClose={() => setConfirmDelete(null)}
      />
    </div>
  );
}

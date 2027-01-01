"use client";

import { useCallback, useEffect, useState } from "react";
import { adminApi } from "@/modules/admin/api";
import { AdminPageIntro, EmptyState } from "@/modules/admin/ui";
import { AdminFilterField, AdminFilters, adminFilterControlClass } from "@/modules/admin/AdminFilters";
import { Modal, OverlayLoader, PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";

type MediaRow = {
  id: string;
  filename: string;
  url: string;
  kind: string;
  mimeType: string;
  size: number;
  altText: string;
  album: string;
};

export default function AdminMediaPage() {
  const toast = useToast();
  const [rows, setRows] = useState<MediaRow[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<MediaRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRows((await adminApi.media({ q: q.trim() || undefined })) as MediaRow[]);
    } catch (err) {
      toast.error(userFacingError(err, "Failed to load media"));
    } finally {
      setLoading(false);
    }
  }, [q, toast]);

  useEffect(() => {
    load();
  }, [load]);

  async function onUpload(file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Could not read the file"));
        reader.readAsDataURL(file);
      });
      await adminApi.uploadMedia({
        filename: file.name,
        mimeType: file.type || "application/octet-stream",
        data,
        altText: file.name,
      });
      toast.success("File uploaded", "Media library");
      await load();
    } catch (err) {
      toast.error(userFacingError(err, "Upload failed"));
    } finally {
      setBusy(false);
    }
  }

  async function onDelete() {
    if (!confirm) return;
    setBusy(true);
    try {
      await adminApi.deleteMedia(confirm.id);
      toast.success("File deleted", "Media library");
      setConfirm(null);
      await load();
    } catch (err) {
      toast.error(userFacingError(err, "Delete failed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <OverlayLoader open={busy} label="Updating media…" />
      <AdminPageIntro
        eyebrow="System"
        title="Media library"
        subtitle="Upload images to Cloudinary when configured, keep PDFs in the database, then reuse them on pages, people, gallery, and site settings."
      />
      <div className="mb-6 border border-line bg-paper p-5">
        <label className="block text-sm text-muted">
          Upload file
          <input className="mt-2 block" type="file" accept="image/*,.pdf,.doc,.docx" onChange={(e) => onUpload(e.target.files?.[0])} />
        </label>
      </div>
      <AdminFilters>
        <AdminFilterField label="Search">
          <input value={q} onChange={(e) => setQ(e.target.value)} className={adminFilterControlClass} placeholder="Filename, alt text, album" />
        </AdminFilterField>
      </AdminFilters>
      {loading ? <PageLoader label="Loading media" /> : null}
      {!loading && rows.length === 0 ? <EmptyState message="No uploaded files yet. Current website images remain as defaults until you replace them." /> : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((row) => (
          <article key={row.id} className="border border-line bg-paper p-4">
            {row.kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={row.url} alt={row.altText || row.filename} className="h-40 w-full object-cover" />
            ) : (
              <p className="flex h-40 items-center justify-center bg-mist text-sm text-muted">{row.mimeType}</p>
            )}
            <p className="mt-3 text-sm font-medium text-ink">{row.filename}</p>
            <p className="text-xs text-muted">{row.album} · {(row.size / 1024).toFixed(0)} KB</p>
            <p className="mt-2 break-all text-xs text-brass">{row.url}</p>
            <button type="button" className="mt-3 text-sm text-red-800 hover:underline" onClick={() => setConfirm(row)}>
              Delete
            </button>
          </article>
        ))}
      </div>
      <Modal
        open={Boolean(confirm)}
        title="Delete file"
        description="Pages that still use this URL will fall back to their previous image if the field is cleared."
        confirmLabel="Delete"
        tone="danger"
        loading={busy}
        onConfirm={onDelete}
        onClose={() => setConfirm(null)}
      />
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/modules/admin/api";
import { userFacingError } from "@/shared/api/request";
import { useToast } from "@/shared/feedback";

type MediaRow = {
  id: string;
  url: string;
  filename: string;
  kind: string;
  altText?: string;
};

export function MediaField({
  label,
  value,
  accept = "image",
  onChange,
}: {
  label: string;
  value: string;
  accept?: "image" | "file";
  onChange: (url: string) => void;
}) {
  const toast = useToast();
  const [library, setLibrary] = useState<MediaRow[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    adminApi
      .media({ kind: accept === "image" ? "image" : undefined })
      .then((rows) => setLibrary(rows as MediaRow[]))
      .catch(() => setLibrary([]));
  }, [accept]);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Could not read the file"));
        reader.readAsDataURL(file);
      });
      const uploaded = (await adminApi.uploadMedia({
        filename: file.name,
        mimeType: file.type || (accept === "image" ? "image/jpeg" : "application/pdf"),
        data,
        altText: file.name,
      })) as MediaRow;
      onChange(String(uploaded.url));
      setLibrary((rows) => [uploaded, ...rows]);
      toast.success("File uploaded", "Media library");
    } catch (err) {
      toast.error(userFacingError(err, "Upload failed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <label className="block text-sm text-muted">
      {label}
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={accept === "image" ? "Image URL or upload" : "File URL or upload"}
        className="mt-2 w-full border border-line px-4 py-3 outline-none focus:border-brass"
      />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <input
          type="file"
          accept={accept === "image" ? "image/*" : ".pdf,.doc,.docx,image/*"}
          disabled={busy}
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        {library.length ? (
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) onChange(e.target.value);
            }}
            className="border border-line bg-paper px-3 py-2 text-sm"
          >
            <option value="">Choose from library</option>
            {library.map((item) => (
              <option key={item.id} value={item.url}>
                {item.filename}
              </option>
            ))}
          </select>
        ) : null}
      </div>
      {accept === "image" && value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="mt-3 h-24 w-auto max-w-full border border-line object-cover" />
      ) : null}
    </label>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { adminApi } from "@/modules/admin/api";
import { AdminPageIntro, EmptyState } from "@/modules/admin/ui";
import { AdminFilterField, AdminFilters, adminFilterControlClass } from "@/modules/admin/AdminFilters";
import { PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";

type Inbox = {
  inquiries: Array<Record<string, unknown>>;
  fairRequests: Array<Record<string, unknown>>;
  contacts: Array<Record<string, unknown>>;
};

export default function AdminInboxPage() {
  const toast = useToast();
  const [data, setData] = useState<Inbox | null>(null);
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const inbox = await adminApi.inbox({
        q: q.trim() || undefined,
        type: type || undefined,
      });
      setData(inbox);
    } catch (err) {
      toast.error(userFacingError(err, "Failed to load inbox"));
    } finally {
      setLoading(false);
    }
  }, [q, type, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const blocks = [
    { title: "Buyer inquiries", rows: data?.inquiries || [], key: "inquiry" },
    { title: "Trade fair requests", rows: data?.fairRequests || [], key: "fair" },
    { title: "Contact messages", rows: data?.contacts || [], key: "contact" },
  ].filter((block) => !type || block.key === type);

  return (
    <div>
      <AdminPageIntro
        eyebrow="Public desk"
        title="Inbox"
        subtitle="Buyer inquiries, trade fair requests and contact messages from the public site."
      />
      <AdminFilters>
        <AdminFilterField label="Search">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Name, email, company, message"
            className={adminFilterControlClass}
          />
        </AdminFilterField>
        <AdminFilterField label="Message type">
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className={adminFilterControlClass}
          >
            <option value="">All types</option>
            <option value="inquiry">Buyer inquiries</option>
            <option value="fair">Trade fair requests</option>
            <option value="contact">Contact messages</option>
          </select>
        </AdminFilterField>
      </AdminFilters>

      {loading ? <PageLoader label="Loading public inbox" /> : null}
      {!loading && !data ? <EmptyState message="Inbox unavailable." /> : null}

      <div className={`space-y-8 ${loading ? "hidden" : ""}`}>
        {blocks.map((block) => (
          <section key={block.title} className="border border-line bg-paper p-5">
            <h2 className="font-display text-2xl">{block.title}</h2>
            {block.rows.length === 0 ? (
              <p className="mt-3 text-sm text-muted">
                {q || type ? "No messages match these filters." : "No messages yet."}
              </p>
            ) : (
              <ul className="mt-4 space-y-3 text-sm">
                {block.rows.map((row) => (
                  <li key={String(row.id)} className="border-t border-line pt-3">
                    <p className="font-medium text-ink">
                      {String(row.fullName || "")} · {String(row.email || "")}
                    </p>
                    <p className="text-muted">
                      {String(row.companyName || row.subject || row.fairName || row.product || "")}
                    </p>
                    <p className="mt-1 text-muted">{String(row.message || "")}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-xs tracking-wide text-brass">{String(row.status || "NEW")}</span>
                      {(["REVIEWED", "CLOSED"] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          className="border border-line px-2 py-1 text-xs hover:border-brass"
                          onClick={async () => {
                            try {
                              await adminApi.updateInbox(block.key, String(row.id), { status });
                              toast.success("Inbox updated", status);
                              load();
                            } catch (err) {
                              toast.error(userFacingError(err, "Could not update message"));
                            }
                          }}
                        >
                          Mark {status.toLowerCase()}
                        </button>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}

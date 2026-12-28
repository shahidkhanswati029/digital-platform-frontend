"use client";

import { PublicForm } from "./PublicForm";
import { associationApi } from "./api";

export function ContactForm() {
  return (
    <div className="border border-line bg-paper p-6 md:p-8">
      <h2 className="font-display text-3xl text-ink">Write to the secretariat</h2>
      <p className="mt-2 mb-6 text-sm text-muted">Messages are stored for follow-up. Existing portal login is unchanged.</p>
      <PublicForm
        submitLabel="Send message"
        confirmTitle="Send this message?"
        onSubmit={(payload) => associationApi.contact(payload)}
        fields={[
          { name: "fullName", label: "Full name", required: true },
          { name: "email", label: "Email", type: "email", required: true },
          { name: "phone", label: "Phone" },
          { name: "subject", label: "Subject" },
          { name: "message", label: "Message", required: true, textarea: true },
        ]}
      />
    </div>
  );
}

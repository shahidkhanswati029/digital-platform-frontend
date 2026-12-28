"use client";

import { PageHero } from "@/shared/layout/PageHero";
import { PublicForm } from "@/modules/association/PublicForm";
import { associationApi } from "@/modules/association/api";

export default function BuyerInquiryPage() {
  return (
    <>
      <PageHero
        title="Submit Your Inquiry"
        subtitle="International buyers can send product inquiries to the association desk."
        eyebrow="Buyer"
      />
      <section className="container-page py-16 md:py-24">
        <div className="mx-auto max-w-3xl border border-line bg-paper p-6 md:p-8">
          <PublicForm
            submitLabel="Submit inquiry"
            confirmTitle="Send this buyer inquiry?"
            onSubmit={(payload) => associationApi.inquiry(payload)}
            fields={[
              { name: "fullName", label: "Full name", required: true },
              { name: "email", label: "Email", type: "email", required: true },
              { name: "companyName", label: "Company" },
              { name: "country", label: "Country" },
              { name: "phone", label: "Phone" },
              { name: "product", label: "Product interest" },
              { name: "message", label: "Inquiry details", required: true, textarea: true },
            ]}
          />
        </div>
      </section>
    </>
  );
}

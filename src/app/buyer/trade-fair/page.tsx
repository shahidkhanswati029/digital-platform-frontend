"use client";

import { PageHero } from "@/shared/layout/PageHero";
import { PublicForm } from "@/modules/association/PublicForm";
import { associationApi } from "@/modules/association/api";

export default function BuyerTradeFairPage() {
  return (
    <>
      <PageHero
        title="Submit Trade Fair"
        subtitle="Request pavilion participation or buyer meetings at upcoming fairs."
        eyebrow="Buyer"
      />
      <section className="container-page py-16 md:py-24">
        <div className="mx-auto max-w-3xl border border-line bg-paper p-6 md:p-8">
          <PublicForm
            submitLabel="Submit trade fair request"
            confirmTitle="Send this trade fair request?"
            onSubmit={(payload) => associationApi.tradeFair(payload)}
            fields={[
              { name: "fullName", label: "Full name", required: true },
              { name: "email", label: "Email", type: "email", required: true },
              { name: "companyName", label: "Company", required: true },
              { name: "phone", label: "Phone" },
              { name: "fairName", label: "Fair name", required: true },
              { name: "message", label: "Notes", textarea: true },
            ]}
          />
        </div>
      </section>
    </>
  );
}

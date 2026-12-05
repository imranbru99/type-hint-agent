import type { Metadata } from "next";
import { QueryNote } from "@/components/notes";
import { StateForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { savePlan } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Prices", description: "Listed Type Hint prices. There is no checkout." };

export default async function PricingAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <p className="kicker">Prices</p>
      <h1>Listed seats</h1>
      <QueryNote saved={query.saved} savedText="Prices saved." />
      <p>Editing a price does not charge anyone. This install has no checkout.</p>
      {plans.map((plan) => (
        <StateForm action={savePlan} submit={`Save ${plan.name}`} key={plan.id}>
          <input type="hidden" name="id" value={plan.id} />
          <label htmlFor={`name-${plan.id}`}>Name<input id={`name-${plan.id}`} name="name" defaultValue={plan.name} /></label>
          <label htmlFor={`price-${plan.id}`}>Price<input id={`price-${plan.id}`} name="price" defaultValue={plan.price} /></label>
          <label htmlFor={`period-${plan.id}`}>Period<input id={`period-${plan.id}`} name="period" defaultValue={plan.period} /></label>
          <label htmlFor={`description-${plan.id}`}>Description<textarea id={`description-${plan.id}`} name="description" defaultValue={plan.description} /></label>
          <label htmlFor={`features-${plan.id}`}>Features, one per line<textarea id={`features-${plan.id}`} name="features" defaultValue={plan.features} /></label>
          <label htmlFor={`sort-${plan.id}`}>Sort<input id={`sort-${plan.id}`} name="sortOrder" type="number" defaultValue={plan.sortOrder} /></label>
          <label className="check" htmlFor={`hot-${plan.id}`}>
            <input id={`hot-${plan.id}`} name="highlighted" type="checkbox" defaultChecked={plan.highlighted} />
            <span>Highlighted</span>
          </label>
        </StateForm>
      ))}
    </>
  );
}

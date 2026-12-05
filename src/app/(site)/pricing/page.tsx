import type { Metadata } from "next";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Type Hint lists copybook, form room, and press seats. This site does not take payment.",
};

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <article>
      <p className="kicker">Pricing</p>
      <h1>Seats, listed in plain figures</h1>
      <p className="lede">
        Prices are stored on the desk so an editor can change them. This site does not run a checkout, does not store a card number, and does not send an invoice by itself. If you want a staff seat, write from the contact page.
      </p>
      <div className="grid-3">
        {plans.map((plan) => (
          <article className={plan.highlighted ? "plan hot" : "plan"} key={plan.id}>
            <h2>{plan.name}</h2>
            <p>
              <strong>{plan.price}</strong> {plan.period}
            </p>
            <p>{plan.description}</p>
            <ul>
              {plan.features
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line) => (
                  <li key={line}>{line}</li>
                ))}
            </ul>
          </article>
        ))}
      </div>
      <p>
        <a className="btn" href="/contact">
          Ask the desk
        </a>
      </p>
    </article>
  );
}

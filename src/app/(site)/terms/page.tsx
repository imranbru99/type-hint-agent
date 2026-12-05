import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using the Type Hint desk, including roles, listed prices, and the limits of a practice line.",
};

export default function TermsPage() {
  return (
    <article className="prose">
      <p className="kicker">Terms</p>
      <h1>Using the copybook desk</h1>
      <p>
        Type Hint is a practice desk for spellings and respellings. You may open a learner account, keep words, and type attempts. You are responsible for the password on that account. Do not share an admin password.
      </p>
      <p>
        Staff may add words. Staff may not edit roles and may not delete users. Those limits are enforced in server actions, not only by hiding a button. Admins may change roles, remove accounts, and turn typeEnabled on or off. The install keeps at least one active admin.
      </p>
      <p>
        Listed prices are information. This site has no checkout. A figure on the pricing page is not a charge. If a seat is arranged, it is arranged outside this application.
      </p>
      <p>
        House respellings are a teaching style for this desk. They are not a warranty that every dictionary prints the same letters. Do not treat a match or a miss as a clinical result. See the disclaimer.
      </p>
      <p>
        You may download your own CSV. You may not scrape accounts or attempt records that are not yours. The journal is published for reading. Draft posts are not public.
      </p>
    </article>
  );
}

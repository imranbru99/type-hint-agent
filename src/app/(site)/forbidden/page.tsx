import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Forbidden",
  description: "That Type Hint action is outside this account. Staff cannot edit roles or delete users.",
};

export default function ForbiddenPage() {
  return (
    <article className="prose">
      <p className="kicker">Forbidden</p>
      <h1>This account cannot do that</h1>
      <p>
        The page or the action is outside your role. Learners stay on their own words. Staff may add words, run jobs, and edit the journal. Staff cannot edit roles and cannot delete users. Those two server actions look at the role name and refuse anyone who is not an admin.
      </p>
      <p>If you followed a link by mistake, go back to your desk or to the public slip.</p>
      <div className="actions">
        <a className="btn" href="/dashboard">
          Your desk
        </a>
        <a className="btn btn-quiet" href="/">
          Home
        </a>
      </div>
    </article>
  );
}

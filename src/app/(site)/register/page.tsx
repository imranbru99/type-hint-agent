import type { Metadata } from "next";
import { StateForm } from "@/components/forms";
import { register } from "@/server/auth-actions";

export const metadata: Metadata = {
  title: "Open a desk",
  description: "Create a Type Hint learner account and add your first word.",
};

export default function RegisterPage() {
  return (
    <article>
      <p className="kicker">Account</p>
      <h1>Open a learner desk</h1>
      <p>New accounts are learners. An admin can later change a role. Staff cannot.</p>
      <StateForm action={register} submit="Create the account">
        <label htmlFor="name">
          Name
          <input id="name" name="name" autoComplete="name" required maxLength={80} />
        </label>
        <label htmlFor="email">
          Email
          <input id="email" name="email" type="email" autoComplete="email" required />
        </label>
        <label htmlFor="password">
          Password
          <input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
        </label>
      </StateForm>
      <p>
        Already have a desk? <a href="/login">Sign in</a>.
      </p>
    </article>
  );
}

import type { Metadata } from "next";
import { StateForm } from "@/components/forms";
import { safeNext } from "@/lib/validators";
import { login } from "@/server/auth-actions";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to the Type Hint desk with your email and password.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const query = await searchParams;
  const next = safeNext(query.next || "/dashboard");
  return (
    <article>
      <p className="kicker">Account</p>
      <h1>Sign in</h1>
      <p>Use the email on the account. Sessions stay in an httpOnly cookie for seven days.</p>
      <StateForm action={login} submit="Sign in">
        <input type="hidden" name="next" value={next} />
        <label htmlFor="email">
          Email
          <input id="email" name="email" type="email" autoComplete="username" required />
        </label>
        <label htmlFor="password">
          Password
          <input id="password" name="password" type="password" autoComplete="current-password" required minLength={8} />
        </label>
      </StateForm>
      <p>
        New here? <a href="/register">Open a learner desk</a>.
      </p>
    </article>
  );
}

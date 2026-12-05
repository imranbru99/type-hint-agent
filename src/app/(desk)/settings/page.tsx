import type { Metadata } from "next";
import { StateForm } from "@/components/forms";
import { QueryNote } from "@/components/notes";
import { saveDeskSettings } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Settings",
  description: "Choose filing notices and update your Type Hint password.",
};

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <>
      <p className="kicker">Settings</p>
      <h1>Notices and password</h1>
      <QueryNote saved={query.saved} savedText="Settings saved." />
      <StateForm action={saveDeskSettings} submit="Save settings">
        <label className="check" htmlFor="notifyOnMatch">
          <input id="notifyOnMatch" name="notifyOnMatch" type="checkbox" defaultChecked={user.notifyOnMatch} />
          <span>Notify me when TYPE_MATCH files a line for my words.</span>
        </label>
        <label htmlFor="currentPassword">
          Current password
          <input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" />
        </label>
        <label htmlFor="nextPassword">
          New password
          <input id="nextPassword" name="nextPassword" type="password" autoComplete="new-password" minLength={8} maxLength={72} />
        </label>
      </StateForm>
      <p className="muted">Leave both password fields empty to keep the current password. The typeEnabled flag is an admin setting, not a personal one.</p>
    </>
  );
}

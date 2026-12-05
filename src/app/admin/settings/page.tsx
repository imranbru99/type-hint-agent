import type { Metadata } from "next";
import { QueryNote } from "@/components/notes";
import { prisma } from "@/lib/db";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Desk settings", description: "Company name, support email, and the typeEnabled flag." };

export default async function SettingsAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const rows = await prisma.setting.findMany();
  const value = (key: string, fallback: string) => rows.find((row) => row.key === key)?.value ?? fallback;
  return (
    <>
      <p className="kicker">Settings</p>
      <h1>Desk settings</h1>
      <QueryNote saved={query.saved} error={query.error} savedText="Settings saved." errors={{ email: "Enter a valid support email." }} />
      <form action={saveSettings} className="stack-form">
        <label htmlFor="companyName">Company name<input id="companyName" name="companyName" defaultValue={value("companyName", "Type Hint")} /></label>
        <label htmlFor="supportEmail">Support email<input id="supportEmail" name="supportEmail" type="email" defaultValue={value("supportEmail", "hello@typehint.test")} /></label>
        <label htmlFor="deskName">Desk name<input id="deskName" name="deskName" defaultValue={value("deskName", "Copybook desk")} /></label>
        <label className="check" htmlFor="typeEnabled">
          <input id="typeEnabled" name="typeEnabled" type="checkbox" defaultChecked={value("typeEnabled", "true") === "true"} />
          <span>typeEnabled — TYPE_MATCH writes filing lines only while this is on.</span>
        </label>
        <button className="btn" type="submit">Save settings</button>
      </form>
    </>
  );
}

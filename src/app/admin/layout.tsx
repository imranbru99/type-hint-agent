import { headers } from "next/headers";
import { AdminShell } from "@/components/shells";
import { requireStaffDesk } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaffDesk();
  const path = (await headers()).get("x-pathname") || "";
  return (
    <AdminShell user={user} path={path}>
      <main id="main" className="wrap-wide page">
        {children}
      </main>
    </AdminShell>
  );
}

import { headers } from "next/headers";
import { SiteShell } from "@/components/shells";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const path = (await headers()).get("x-pathname") || "";
  return (
    <SiteShell path={path}>
      <main id="main" className="wrap page">
        {children}
      </main>
    </SiteShell>
  );
}

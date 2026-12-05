import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireStaffDesk } from "@/server/session";

export const metadata: Metadata = { title: "Permissions", description: "What each Type Hint permission allows." };

export default async function PermissionsPage() {
  await requireStaffDesk();
  const permissions = await prisma.permission.findMany({
    include: { roles: { include: { role: true } } },
    orderBy: { key: "asc" },
  });
  return (
    <>
      <p className="kicker">Permissions</p>
      <h1>What each key allows</h1>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>Key</th><th>Name</th><th>Roles</th><th>Meaning</th></tr>
          </thead>
          <tbody>
            {permissions.map((permission) => (
              <tr key={permission.id}>
                <td>{permission.key}</td>
                <td>{permission.name}</td>
                <td>{permission.roles.map((row) => row.role.name).sort().join(", ")}</td>
                <td>{permission.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

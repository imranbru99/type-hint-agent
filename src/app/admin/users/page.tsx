import type { Metadata } from "next";
import { QueryNote } from "@/components/notes";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Accounts", description: "Accounts on this Type Hint install." };

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("users.read");
  const query = await searchParams;
  const users = await prisma.user.findMany({ include: { role: true }, orderBy: { email: "asc" } });
  return (
    <>
      <p className="kicker">Accounts</p>
      <h1>People on the desk</h1>
      <QueryNote saved={query.saved} savedText="Account removed." />
      <p><a className="btn" href="/admin/users/new">New account</a></p>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>Active</th></tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td><a href={`/admin/users/${user.id}`}>{user.name}</a></td>
                <td>{user.email}</td>
                <td>{user.role.name}</td>
                <td>{user.active ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

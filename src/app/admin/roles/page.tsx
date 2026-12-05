import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireStaffDesk } from "@/server/session";

export const metadata: Metadata = { title: "Roles", description: "Admin, staff, and learner roles on Type Hint." };

export default async function RolesPage() {
  await requireStaffDesk();
  const roles = await prisma.role.findMany({ include: { permissions: true, users: true }, orderBy: { name: "asc" } });
  return (
    <>
      <p className="kicker">Roles</p>
      <h1>Three roles</h1>
      <p>Names stay ADMIN, STAFF, and USER. An admin may edit the description and the permission boxes. Staff can read this list. The save action refuses staff.</p>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>Role</th><th>People</th><th>Permissions</th><th>Description</th></tr>
          </thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role.id}>
                <td><a href={`/admin/roles/${role.id}`}>{role.name}</a></td>
                <td>{role.users.length}</td>
                <td>{role.permissions.length}</td>
                <td>{role.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p><a href="/admin/permissions">Read the permission list</a></p>
    </>
  );
}

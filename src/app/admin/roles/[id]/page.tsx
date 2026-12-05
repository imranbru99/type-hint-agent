import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QueryNote } from "@/components/notes";
import { prisma } from "@/lib/db";
import { saveRole } from "@/server/admin-actions";
import { requireStaffDesk } from "@/server/session";

export const metadata: Metadata = { title: "Role", description: "Role description and permissions on Type Hint." };

export default async function RoleDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const actor = await requireStaffDesk();
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const selected = new Set(role.permissions.map((row) => row.permissionId));
  return (
    <>
      <p className="kicker">Role</p>
      <h1>{role.name}</h1>
      <QueryNote saved={query.saved} error={query.error} savedText="Role saved." errors={{ description: "Write a description of at least 8 characters." }} />
      <p>Server actions still refuse role edits and account deletion from anyone who is not an admin, even if a box on this page is ticked.</p>
      {actor.role === "ADMIN" ? (
        <form action={saveRole} className="stack-form">
          <input type="hidden" name="id" value={role.id} />
          <label htmlFor="description">
            Description
            <textarea id="description" name="description" defaultValue={role.description} />
          </label>
          {permissions.map((permission) => (
            <label className="check" key={permission.id}>
              <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={selected.has(permission.id)} />
              <span>
                <strong>{permission.name}</strong>
                <small>{permission.key} — {permission.description}</small>
              </span>
            </label>
          ))}
          <button className="btn" type="submit">Save role</button>
        </form>
      ) : (
        <ul>
          {permissions.filter((permission) => selected.has(permission.id)).map((permission) => (
            <li key={permission.id}>{permission.name} — {permission.description}</li>
          ))}
        </ul>
      )}
    </>
  );
}

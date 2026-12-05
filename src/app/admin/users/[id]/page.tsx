import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QueryNote } from "@/components/notes";
import { StateForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { deleteUser, saveUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Account", description: "Edit a Type Hint account." };

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user) notFound();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const canWrite = actor.role === "ADMIN" || actor.permissions.includes("users.write");
  return (
    <>
      <p className="kicker">{user.role.name}</p>
      <h1>{user.name}</h1>
      <QueryNote
        saved={query.saved}
        error={query.error}
        savedText="Account saved."
        errors={{
          confirm: "Tick the confirmation box before deleting an account.",
          self: "You cannot delete the account you are using.",
          "last-admin": "Keep at least one active admin.",
        }}
      />
      {canWrite ? (
        <StateForm action={saveUser} submit="Save account">
          <input type="hidden" name="id" value={user.id} />
          <label htmlFor="name">Name<input id="name" name="name" defaultValue={user.name} required /></label>
          <label htmlFor="email">Email<input id="email" name="email" type="email" defaultValue={user.email} required /></label>
          <label htmlFor="phone">Phone<input id="phone" name="phone" defaultValue={user.phone} /></label>
          <label htmlFor="address">Address<input id="address" name="address" defaultValue={user.address} /></label>
          <label htmlFor="password">New password<input id="password" name="password" type="password" autoComplete="new-password" /></label>
          {actor.role === "ADMIN" ? (
            <label htmlFor="roleId">
              Role
              <select id="roleId" name="roleId" defaultValue={user.roleId}>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </select>
            </label>
          ) : (
            <p>Role stays {user.role.name}. Staff cannot change it.</p>
          )}
          <label className="check" htmlFor="active">
            <input id="active" name="active" type="checkbox" defaultChecked={user.active} />
            <span>Active</span>
          </label>
          <label className="check" htmlFor="notifyOnMatch">
            <input id="notifyOnMatch" name="notifyOnMatch" type="checkbox" defaultChecked={user.notifyOnMatch} />
            <span>Send filing notices</span>
          </label>
        </StateForm>
      ) : (
        <p>{user.email} · {user.role.name} · {user.active ? "Active" : "Inactive"}</p>
      )}
      {actor.role === "ADMIN" ? (
        <form action={deleteUser} className="stack-form">
          <h2>Delete this account</h2>
          <input type="hidden" name="id" value={user.id} />
          <label className="check" htmlFor="confirm">
            <input id="confirm" name="confirm" type="checkbox" />
            <span>I understand this removes the account and the words they own.</span>
          </label>
          <button className="btn" type="submit">Delete account</button>
        </form>
      ) : (
        <p className="notice">Staff cannot delete accounts. The delete action refuses this role.</p>
      )}
    </>
  );
}

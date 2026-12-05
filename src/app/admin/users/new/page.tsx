import type { Metadata } from "next";
import { StateForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { saveUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "New account", description: "Create a Type Hint account." };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const learner = roles.find((role) => role.name === "USER");
  return (
    <>
      <p className="kicker">New account</p>
      <h1>Create an account</h1>
      <p>{actor.role === "ADMIN" ? "Choose a role. You are an admin." : "Staff can create a learner. A different role is refused."}</p>
      <StateForm action={saveUser} submit="Create account">
        <label htmlFor="name">Name<input id="name" name="name" required /></label>
        <label htmlFor="email">Email<input id="email" name="email" type="email" required /></label>
        <label htmlFor="phone">Phone<input id="phone" name="phone" /></label>
        <label htmlFor="address">Address<input id="address" name="address" /></label>
        <label htmlFor="password">Password<input id="password" name="password" type="password" required minLength={8} maxLength={72} /></label>
        {actor.role === "ADMIN" ? (
          <label htmlFor="roleId">
            Role
            <select id="roleId" name="roleId" defaultValue={learner?.id}>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>{role.name}</option>
              ))}
            </select>
          </label>
        ) : (
          <input type="hidden" name="roleId" value={learner?.id || ""} />
        )}
        <label className="check" htmlFor="active">
          <input id="active" name="active" type="checkbox" defaultChecked />
          <span>Active</span>
        </label>
        <label className="check" htmlFor="notifyOnMatch">
          <input id="notifyOnMatch" name="notifyOnMatch" type="checkbox" defaultChecked />
          <span>Send filing notices</span>
        </label>
      </StateForm>
    </>
  );
}

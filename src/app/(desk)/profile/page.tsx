import type { Metadata } from "next";
import { StateForm } from "@/components/forms";
import { QueryNote } from "@/components/notes";
import { saveProfile } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Profile",
  description: "Update the name, phone, and address on your Type Hint account.",
};

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <>
      <p className="kicker">Profile</p>
      <h1>{user.name}</h1>
      <QueryNote saved={query.saved} savedText="Profile saved." />
      <dl className="meta">
        <div>
          <dt>Email</dt>
          <dd>{user.email}</dd>
        </div>
        <div>
          <dt>Role</dt>
          <dd>{user.role}</dd>
        </div>
      </dl>
      <p>Email and role are changed by an admin. Staff cannot change a role.</p>
      <StateForm action={saveProfile} submit="Save profile">
        <label htmlFor="name">
          Name
          <input id="name" name="name" defaultValue={user.name} required maxLength={80} />
        </label>
        <label htmlFor="phone">
          Phone
          <input id="phone" name="phone" defaultValue={user.phone} maxLength={40} />
        </label>
        <label htmlFor="address">
          Address
          <input id="address" name="address" defaultValue={user.address} maxLength={160} />
        </label>
      </StateForm>
    </>
  );
}

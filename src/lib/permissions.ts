export const PERMISSIONS = [
  {
    key: "words.read.own",
    name: "Read own words",
    description: "View words on the signed-in account, including the stored respelling and the filed line.",
  },
  {
    key: "words.write.own",
    name: "Write own words",
    description: "Add a spelling and a respelling for yourself, and type an attempt.",
  },
  {
    key: "words.read.all",
    name: "Read every word",
    description: "View every word on this Type Hint install.",
  },
  {
    key: "words.write.all",
    name: "Write every word",
    description: "Add and edit words for any learner. This does not change a role or delete an account.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit account details",
    description: "Create accounts and update names and contact details. Role changes stay with admins.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account. Admin server actions only. Staff actions refuse this.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change role descriptions and permissions. Admin server actions only. Staff actions refuse this.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the TYPE_MATCH queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due TYPE_MATCH jobs and queue a filing pass.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change desk settings, including the typeEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit listed prices, quotes, and the mark register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail. Spellings and typed respellings are not copied into the trail.",
  },
  {
    key: "export.words",
    name: "Export words",
    description: "Download a CSV of every word, attempt, and filing line.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["words.read.own", "words.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isStaffDesk(role: string) {
  return role === "ADMIN" || role === "STAFF";
}

import { logout } from "@/server/auth-actions";
import type { SessionUser } from "@/lib/types";
import { ThemeToggle } from "@/components/theme-toggle";

const siteLinks = [
  ["/slip", "The slip"],
  ["/respellings", "Respellings"],
  ["/match", "Match"],
  ["/line", "The line"],
  ["/blog", "Journal"],
  ["/pricing", "Pricing"],
  ["/faq", "Questions"],
];

const deskLinks = [
  ["/dashboard", "Today"],
  ["/words", "Words"],
  ["/words/new", "New word"],
  ["/attempts", "Attempts"],
  ["/filings", "Filings"],
  ["/notifications", "Notices"],
  ["/export", "CSV"],
  ["/guide", "Guide"],
  ["/profile", "Profile"],
  ["/settings", "Settings"],
];

const adminLinks = [
  ["/admin", "Overview"],
  ["/admin/words", "Words"],
  ["/admin/attempts", "Attempts"],
  ["/admin/filings", "Filings"],
  ["/admin/users", "Accounts"],
  ["/admin/roles", "Roles"],
  ["/admin/jobs", "Jobs"],
  ["/admin/blog", "Journal"],
  ["/admin/contacts", "Messages"],
  ["/admin/settings", "Settings"],
  ["/admin/audit", "Audit"],
  ["/admin/export", "CSV"],
];

function Mark() {
  return (
    <span className="mark" aria-hidden="true">
      <i />
      <i />
    </span>
  );
}

function Nav({ links, path }: { links: string[][]; path: string }) {
  const ranked = [...links].sort((a, b) => b[0].length - a[0].length);
  const active = ranked.find(([href]) => path === href || path.startsWith(`${href}/`))?.[0] ?? "";
  return (
    <nav className="nav" aria-label="Sections">
      {links.map(([href, label]) => (
        <a key={href} href={href} aria-current={href === active ? "page" : undefined}>
          {label}
        </a>
      ))}
    </nav>
  );
}

export function SiteShell({ children, path }: { children: React.ReactNode; path: string }) {
  return (
    <>
      <header className="bar">
        <div className="bar-row wrap-wide">
          <a className="brand" href="/">
            <Mark />
            <strong>Type Hint</strong>
          </a>
          <Nav links={siteLinks} path={path} />
          <div className="cluster">
            <ThemeToggle />
            <a className="btn btn-quiet" href="/login">
              Sign in
            </a>
            <a className="btn" href="/register">
              Open a desk
            </a>
          </div>
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <div className="wrap-wide">
          <p>Type Hint puts a word between two ruled lines and asks you to type the stored respelling.</p>
          <nav aria-label="Footer">
            <a href="/about">About</a>
            <a href="/features">Features</a>
            <a href="/sample">Sample</a>
            <a href="/plain">Plain words</a>
            <a href="/contact">Contact</a>
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
            <a href="/disclaimer">Disclaimer</a>
            <a href="/accessibility">Accessibility</a>
          </nav>
        </div>
      </footer>
    </>
  );
}

export function DeskShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  return (
    <>
      <header className="bar">
        <div className="bar-row wrap-wide">
          <a className="brand" href="/dashboard">
            <Mark />
            <strong>Type Hint</strong>
          </a>
          <Nav links={deskLinks} path={path} />
          <div className="cluster">
            {user.role === "ADMIN" || user.role === "STAFF" ? (
              <a className="btn btn-quiet" href="/admin">
                Admin
              </a>
            ) : null}
            <ThemeToggle />
            <form action={logout}>
              <button className="btn btn-quiet" type="submit">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <div className="wrap-wide">
          <p>
            Signed in as {user.name} ({user.role}). Type the respelling. Match ignores case and extra space.
          </p>
        </div>
      </footer>
    </>
  );
}

export function AdminShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  return (
    <>
      <header className="bar">
        <div className="bar-row wrap-wide">
          <a className="brand" href="/admin">
            <Mark />
            <strong>Type Hint</strong>
          </a>
          <Nav links={adminLinks} path={path} />
          <div className="cluster">
            <a className="btn btn-quiet" href="/dashboard">
              Desk
            </a>
            <ThemeToggle />
            <form action={logout}>
              <button className="btn btn-quiet" type="submit">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <div className="wrap-wide">
          <p>
            {user.name} · {user.role}. Staff may add words. Staff cannot edit roles or delete accounts.
          </p>
        </div>
      </footer>
    </>
  );
}

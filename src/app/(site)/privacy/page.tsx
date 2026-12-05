import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Type Hint stores: accounts, words, typed attempts, and contact messages. No audio and no sale of data.",
};

export default function PrivacyPage() {
  return (
    <article className="prose">
      <p className="kicker">Privacy</p>
      <h1>What this desk stores</h1>
      <p>
        An account holds a name, an email, a password hash, an optional phone and address, a role, and a notice preference. A word holds a spelling, a respelling, a gloss, and a filing line. An attempt holds the trimmed text you typed and whether it matched. A contact message holds the name, email, subject, and message you submitted.
      </p>
      <p>
        The session is an HS256 JSON Web Token in an httpOnly cookie. It lasts seven days. The database is SQLite on the install, in prisma/dev.db. There is no Redis cache, no third-party login, and no payment processor, because the site does not take payment.
      </p>
      <p>
        Type Hint does not request a microphone and does not store audio. Typed respellings are visible to the account that owns the word, to staff who can read every word, and to admins. They are not placed in the audit trail. The trail records that an attempt was stored, not the letters.
      </p>
      <p>
        Public pages show the house list and the worked example for queue. Words you add for yourself are not published on the marketing pages. CSV downloads follow the same boundary: your rows, unless the account has export access for the whole install.
      </p>
      <p>
        To ask for a correction or a deletion, use the contact form. Account deletion is an admin action. Staff cannot delete users.
      </p>
    </article>
  );
}

import type { Metadata } from "next";
import { StateForm } from "@/components/forms";
import { QueryNote } from "@/components/notes";
import { publicBrand } from "@/lib/settings";
import { sendMessage } from "@/server/contact-actions";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write to the Type Hint desk. The message is stored for an editor. The site does not send email.",
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const query = await searchParams;
  const brand = await publicBrand();
  return (
    <article>
      <p className="kicker">Contact</p>
      <h1>Write to {brand.deskName}</h1>
      <p>
        Messages are stored on this install for someone with the messages desk. The site does not deliver email and does not reply by itself. The public address on the page is {brand.supportEmail}. Imran Ahmed publishes Type Hint. The GitHub profile is https://github.com/imranbru99 and the mailbox is me@imrandev.bd.
      </p>
      <QueryNote saved={query.saved} savedText="The message is stored on the desk." />
      <StateForm action={sendMessage} submit="Send the message">
        <label htmlFor="name">
          Name
          <input id="name" name="name" autoComplete="name" required maxLength={80} />
        </label>
        <label htmlFor="email">
          Email
          <input id="email" name="email" type="email" autoComplete="email" required maxLength={160} />
        </label>
        <label htmlFor="subject">
          Subject
          <input id="subject" name="subject" required maxLength={140} />
        </label>
        <label htmlFor="message">
          Message
          <textarea id="message" name="message" required maxLength={4000} />
        </label>
      </StateForm>
    </article>
  );
}

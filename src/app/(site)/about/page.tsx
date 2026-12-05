import type { Metadata } from "next";
import { publicBrand } from "@/lib/settings";

export const metadata: Metadata = {
  title: "About",
  description: "Type Hint is a copybook desk for spelling and respelling, published for learners, tutors, and literacy rooms.",
};

export default async function AboutPage() {
  const brand = await publicBrand();
  return (
    <article className="prose">
      <p className="kicker">About</p>
      <h1>A desk for the word and the line under it</h1>
      <p>
        {brand.companyName} is a small practice desk. A learner sees a spelling such as queue, colonel, or yacht, and types the respelling that was stored with it. The comparison is ordinary text: trim the ends, fold the case, and decide match or miss.
      </p>
      <p>
        The visual is a copybook slip. Cream paper, navy ink, and exactly two horizontal rules. The word sits between those rules. The answer is typed in the field underneath, not spoken into a device. This install does not record audio and does not call a speech model.
      </p>
      <p>
        {brand.deskName} keeps three kinds of account. An admin runs the install, including roles and account removal. Staff may add words for learners, edit the journal, and run TYPE_MATCH. A learner keeps a personal set of words and types attempts. Staff server actions refuse role edits and refuse account deletion.
      </p>
      <p>
        The house list on this install uses real English words and respellings a tutor can say aloud in class: queue is KYOO, colonel is KER-nl, choir is KWY-er. Capitals mark stress. A hyphen marks a break you can see. The letters saved are the letters that come back.
      </p>
      <p>
        {brand.companyName} is published by Imran Ahmed. Write to {brand.supportEmail} from the contact page, or read the journal for the house style. There is no checkout on this site. A paid seat, if you want one, is arranged by a person.
      </p>
    </article>
  );
}

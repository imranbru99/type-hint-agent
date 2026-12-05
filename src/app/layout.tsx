import type { Metadata } from "next";
import Script from "next/script";
import { publicBrand } from "@/lib/settings";
import "./globals.css";

export const dynamic = "force-dynamic";

const fallbackDescription =
  "Type Hint shows a word between two ruled lines and asks the learner to type the stored respelling. Match is trimmed and case-insensitive. TYPE_MATCH files a line such as 3 of 4.";

export async function generateMetadata(): Promise<Metadata> {
  let company = "Type Hint";
  try {
    company = (await publicBrand()).companyName;
  } catch {
    company = "Type Hint";
  }
  return {
    metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
    title: { default: `${company} · Type the stored respelling`, template: `%s · ${company}` },
    description: fallbackDescription,
    applicationName: company,
    authors: [{ name: "Imran Ahmed", url: "https://github.com/imranbru99" }],
    creator: "Imran Ahmed",
    openGraph: {
      type: "website",
      siteName: company,
      title: `${company} · Type the stored respelling`,
      description: fallbackDescription,
    },
    twitter: { card: "summary_large_image", title: `${company} · Type the stored respelling`, description: fallbackDescription },
    robots: { index: true, follow: true },
  };
}

const themeBoot = `(function(){try{var k="typehint-theme";var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body>
        <Script id="theme-boot" strategy="beforeInteractive">
          {themeBoot}
        </Script>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Arimo } from "next/font/google";
import localFont from "next/font/local";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { Flow } from "@/components/Flow";
import { Wordmark } from "@/components/Wordmark";
import { Chat } from "@/components/Chat";
import { BottomBar, Header } from "@/components/Chrome";
import { Guide } from "@/components/Guide";
import { OrderProvider } from "@/components/Order";
import { cafe, isConcept } from "@/data/cafe";
import "./globals.css";

// Drawn from the cafe's logo. See scripts/make-font.cjs.
const display = localFont({ src: "../assets/fonts/nuu-display.otf", variable: "--f-display", adjustFontFallback: false });
const body = Arimo({ subsets: ["latin", "latin-ext"], variable: "--f-body" });

export const metadata: Metadata = {
  metadataBase: new URL(cafe.url),
  title: { default: "NÚU Cafe | Coffee, bakery and brunch in Mactan, Cebu", template: "%s | NÚU Cafe" },
  description: "Coffee, fresh pastries and brunch under towering bamboo columns in Mactan, Lapu-Lapu City, Cebu. Open every day, 8AM to 12AM.",
  openGraph: { type: "website", siteName: "NÚU Cafe", locale: "en_PH" },
  twitter: { card: "summary_large_image" },
  robots: isConcept ? { index: false, follow: false } : undefined,
};
export const viewport: Viewport = { themeColor: "#241b15", viewportFit: "cover" };

const schema = {
  "@context": "https://schema.org", "@type": "CafeOrCoffeeShop", name: cafe.name, url: cafe.url, telephone: "+639567854602", email: cafe.email,
  address: { "@type": "PostalAddress", streetAddress: cafe.street, addressLocality: "Lapu-Lapu City", addressRegion: "Cebu", addressCountry: "PH" },
  openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "08:00", closes: "23:59" },
  hasMenu: `${cafe.url}/menu`, currenciesAccepted: "PHP",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en-PH" suppressHydrationWarning className={`${display.variable} ${body.variable}`}><body>
    <Flow />
    <OrderProvider>
      <Header />
      <main id="main">{children}</main>
      <footer className="foot on-dark" data-tone="dark">
        <div className="row">
          <div><Wordmark /><p className="mt-4">{cafe.tagline}</p></div>
          <ul>{[["/", "Walkthrough"], ["/menu", "Menu"], ["/about", "About"], ["/visit", "Visit and contact"]].map(([h, l]) => <li key={h}><Link href={h}>{l}</Link></li>)}</ul>
          <ul>{[["/faq", "FAQ"], ["/partner", "Partner with us"], ["/privacy", "Privacy"]].map(([h, l]) => <li key={h}><Link href={h}>{l}</Link></li>)}</ul>
          <ul><li><a href={cafe.phoneLink}>{cafe.phone}</a></li><li><a href={`mailto:${cafe.email}`}>{cafe.email}</a></li><li className="py-[5px]">Messenger: {cafe.messenger}</li></ul>
        </div>
        {isConcept && <p className="tiny">An independent design concept, not run by NÚU Cafe. The name, logo and photos belong to the cafe. The 3D hall is an illustration based on photos of the cafe.</p>}
      </footer>
      <Guide /><BottomBar /><Chat />
    </OrderProvider>
    {!isConcept && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />}
    <Analytics />
  </body></html>;
}

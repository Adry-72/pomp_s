import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import CookieBanner from "@/components/CookieBanner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://www.pompswim.com"

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Pomp's® | Divise Sportive Personalizzate",
    template: "%s | Pomp's®",
  },
  description:
    "Divise sportive personalizzate su misura: nuoto, pallanuoto, atletica e altro. Artigianato di qualità, consegna in tutta Italia. Richiedi il tuo preventivo gratuito.",
  keywords: ["divise sportive", "abbigliamento sportivo personalizzato", "divise nuoto", "divise pallanuoto", "su misura", "Pomp's"],
  authors: [{ name: "Pomp's®" }],
  creator: "Pomp's®",
  openGraph: {
    type: "website",
    locale: "it_IT",
    url: SITE_URL,
    siteName: "Pomp's®",
    title: "Pomp's® | Divise Sportive Personalizzate",
    description:
      "Divise sportive personalizzate su misura. Artigianato di qualità per la tua squadra.",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Pomp's — Divise Sportive" }, { url: "/logo.png", width: 140, height: 70, alt: "Pomp's" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pomp's® | Divise Sportive Personalizzate",
    description: "Divise sportive personalizzate su misura per la tua squadra.",
    images: ["/og-image.jpg"],
  },
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  alternates: {
    canonical: SITE_URL,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SportsActivityLocation",
  name: "Pomp's®",
  description: "Divise sportive personalizzate su misura. Artigianato di qualità per squadre di ogni sport.",
  url: "https://www.pompswim.com",
  email: "turtoropompilio@gmail.com",
  telephone: "+393483271755",
  sameAs: [
    "https://www.instagram.com/pompswim",
    "https://www.facebook.com/pomps",
  ],
  makesOffer: {
    "@type": "Offer",
    name: "Divise sportive personalizzate",
    description: "Realizzazione di divise sportive su misura per squadre",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="it"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
        <CookieBanner />
      </body>
    </html>
  );
}

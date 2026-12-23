import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://dpp-generator-beta.vercel.app";

const TITLE = "DPP Generator — Class 3–10 Maths DPP PDF | Study Point Akbarnagar";
const DESCRIPTION =
  "Free DPP Generator: Class 3 se 10 tak Maths DPP aur Test Paper PDF banayein — Bihar Board + NCERT, Hindi/English medium, har sawal naya, repeat nahi. Study Point Akbarnagar. Download Class 10 Maths DPP PDF in one tap.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  verification: { google: "_-YO7af5LdkY0Fgm_Y8liCOQI1SX9z3hkDVj1YSYdWU" },
  title: { default: TITLE, template: "%s | DPP Generator — Study Point Akbarnagar" },
  description: DESCRIPTION,
  keywords: [
    "DPP Generator", "Class 10 Maths DPP PDF", "Study Point Akbarnagar",
    "Maths DPP", "DPP PDF download", "Bihar Board Class 10 Maths",
    "NCERT Class 10 Maths DPP", "Hindi medium DPP", "Test Paper Generator",
    "Class 3 to 10 Maths practice", "Olympiad level questions",
    "डीपीपी जनरेटर", "कक्षा 10 गणित DPP", "गणित अभ्यास प्रश्न PDF",
    "स्टडी पॉइंट अकबरनगर", "बिहार बोर्ड गणित",
  ],
  authors: [{ name: "Study Point Akbarnagar" }],
  creator: "Study Point Akbarnagar",
  publisher: "Study Point Akbarnagar",
  alternates: { canonical: "/" },
  manifest: "/manifest.webmanifest",
  applicationName: "Study Point DPP",
  appleWebApp: { capable: true, title: "Study Point DPP", statusBarStyle: "default" },
  icons: { apple: "/pwa-icon/192" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  openGraph: {
    type: "website",
    locale: "hi_IN",
    alternateLocale: ["en_IN"],
    url: SITE_URL,
    siteName: "DPP Generator — Study Point Akbarnagar",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/icon-512.svg", width: 512, height: 512, alt: "DPP Generator — Study Point Akbarnagar" }],
  },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION, images: ["/icon-512.svg"] },
};

export const viewport: Viewport = { themeColor: "#0A2E6E", width: "device-width", initialScale: 1 };

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "DPP Generator — Study Point Akbarnagar",
      alternateName: ["DPP Generator", "Study Point DPP", "डीपीपी जनरेटर"],
      inLanguage: ["hi", "en"],
      publisher: { "@id": `${SITE_URL}/#org` },
    },
    {
      "@type": "EducationalOrganization",
      "@id": `${SITE_URL}/#org`,
      name: "Study Point Akbarnagar",
      url: SITE_URL,
      logo: `${SITE_URL}/icon-512.svg`,
      address: { "@type": "PostalAddress", addressLocality: "Akbarnagar", addressRegion: "Bihar", addressCountry: "IN" },
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#app`,
      name: "DPP Generator",
      url: SITE_URL,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      inLanguage: ["hi", "en"],
      description: DESCRIPTION,
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      provider: { "@id": `${SITE_URL}/#org` },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi">
      <head>
        {/* Devanagari font pakka load ho (23 Dec jaanch): pehle sirf
            font ka naam CSS me tha, load kahin nahi hota tha — jis
            phone/computer me Hindi font pehle se na ho wahan Hindi
            □□□ dikhta tha. Ab Noto Sans Devanagari yahi se aayega,
            na aaye to phone ka apna Hindi font chalega. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        {children}
      </body>
    </html>
  );
}

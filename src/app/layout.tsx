import type { Metadata, Viewport } from "next";
import { Playfair, Schibsted_Grotesk } from "next/font/google";
import Bars from "@/components/Bars";
import Loader from "@/components/Loader";
import Motion from "@/components/Motion";
import "./globals.css";

const sans = Schibsted_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-schibsted",
});

const serif = Playfair({
  subsets: ["latin", "latin-ext"],
  style: "italic",
  axes: ["opsz"],
  variable: "--font-playfair",
});

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://fernando-halim.vercel.app/"),
  title: "Fernando Halim | Fullstack Developer",
  description:
    "Fullstack developer based in Indonesia, specializing in fraud detection systems and modern web applications.",
  keywords: [
    "Fernando Halim",
    "Fullstack Developer",
    "Java Application Developer",
    "Spring Boot",
    "React",
    "Go",
    "Fraud Detection Systems",
    "Payment Gateway",
    "Indonesia",
  ],
  authors: [{ name: "Fernando Halim" }],
  creator: "Fernando Halim",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://fernando-halim.vercel.app/",
    title: "Fernando Halim | Fullstack Developer",
    description:
      "Fullstack developer specializing in fraud detection systems and modern web applications.",
    siteName: "Fernando Halim Portfolio",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Fernando Halim - Fullstack Developer Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fernando Halim | Fullstack Developer",
    description:
      "Fullstack developer specializing in fraud detection systems and modern web applications.",
    images: ["/opengraph-image.png"],
  },
};

// Decided before first paint: `loading` shows the loading page, and `fx` holds the
// rising lines down until Motion lets them go. Without scripts neither is ever set.
const BOOT =
  "document.documentElement.classList.add('loading');" +
  "if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('fx')";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <Loader />
        <Motion />
        <Bars>{children}</Bars>
      </body>
    </html>
  );
}

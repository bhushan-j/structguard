import type { Metadata } from "next";
import { Geist } from "next/font/google";
import DesignPreview from "@/components/DesignPreview";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

const themeBoot = `(function(){try{var d=document.documentElement;var t=localStorage.getItem("theme");if(t==="light"||t==="dark")d.setAttribute("data-theme",t);var p=localStorage.getItem("palette-preview");if(p==="structural")d.setAttribute("data-palette",p);var l=localStorage.getItem("layout-preview");if(l==="phi")d.setAttribute("data-layout",l);}catch(e){}})();`;

export const metadata: Metadata = {
  title: "Structguard Construction Services",
  description:
    "Estimates, BIM, and project controls for infrastructure and building work before the first shovel.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
      </head>
      <body className="min-h-screen bg-bg text-ink antialiased">
        <SiteHeader />
        {children}
        <SiteFooter />
        <DesignPreview />
      </body>
    </html>
  );
}

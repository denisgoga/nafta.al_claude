import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MobileTabBar } from "@/components/Nav";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"] });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin", "latin-ext"], weight: ["600", "700", "800"] });

const SITE_URL = process.env.SITE_URL ?? "https://nafta.al";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "nafta.al: Çmimi i naftës dhe benzinës sot në Shqipëri",
    template: "%s | nafta.al",
  },
  description:
    "Çmimet e sotme të naftës, benzinës dhe gazit në çdo stacion në Shqipëri. Gjej karburantin më të lirë pranë teje, falas.",
  openGraph: { siteName: "nafta.al", locale: "sq_AL", type: "website" },
};

export const viewport: Viewport = { themeColor: "#0a1a2f" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sq" className={`${inter.variable} ${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <MobileTabBar />
      </body>
    </html>
  );
}

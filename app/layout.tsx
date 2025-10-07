import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { NavigationBar } from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import ConditionalLayout from "@/app/components/ConditionalLayout";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Pretty AI | All-in-one solution for building SaaS ",
  description:
    "Prettyai is your AI co-founder, developer, and DevOps team, all in one. Describe your app in plain English, and watch our agents build, launch, and scale it for you.",
  icons: {
    icon: "/logo.png",
  },
};
import Providers from "./providers";


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ConditionalLayout>
          <Providers>{children}</Providers>
        </ConditionalLayout>
      </body>
    </html>
  );
}

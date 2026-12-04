import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import UserSwitcher from "@/components/UserSwitcher";

export const metadata: Metadata = {
  title: "Ajaia Docs",
  description: "A lightweight collaborative document editor",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <Link href="/" className="brand">
            <span className="logo">A</span> Ajaia Docs
          </Link>
          <UserSwitcher />
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}

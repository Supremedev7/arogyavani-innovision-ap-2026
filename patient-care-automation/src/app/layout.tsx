import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Voice-First Patient Care & Escalation System",
  description:
    "Zero-portal automated Telugu voice check-ins, no-mobile caretaker/ASHA routing, and 104/108 helpline forwarding.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-100">
        {children}
      </body>
    </html>
  );
}

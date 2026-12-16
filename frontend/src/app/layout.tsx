import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Model Marketplace",
  description:
    "Manage user roles and solution access, browse the solution catalogue, review activity logs and monitor application statistics.",
  icons: { icon: "/favicon.png" },
  robots: { index: false },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

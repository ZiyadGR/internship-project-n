import { cookies } from "next/headers";
import { LanguageProvider } from "@/components/language";
import { languageCookie } from "@/lib/i18n";
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { Providers } from "@/components/session";
import "./globals.css";
export const metadata: Metadata = {
  title: "Model Marketplace | OCP Group",
};
const themeScript = `try { document.documentElement.dataset.theme = localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light') } catch {}`;
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale =
    (await cookies()).get(languageCookie)?.value === "fr" ? "fr" : "en";
  return (
    <html
      lang={locale}
      data-scroll-behavior="smooth"
      className={GeistSans.variable}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <LanguageProvider initialLocale={locale}>
          <Providers>{children}</Providers>
        </LanguageProvider>
      </body>
    </html>
  );
}

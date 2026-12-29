import { Suspense } from "react";
import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { FeedbackProvider, PageLoader } from "@/shared/feedback";
import { AppChrome } from "@/shared/layout/AppChrome";
import { SiteFooter } from "@/shared/layout/SiteFooter";
import { ThemeProvider } from "@/shared/theme/ThemeProvider";
import { getBackendApiBase } from "@/shared/api/base";
import "./globals.css";

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const sans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const apiOrigin = getBackendApiBase().replace(/\/api\/?$/, "");

export const metadata: Metadata = {
  title: {
    default: "Leather Garments Association | LGA Digital",
    template: "%s | LGA Digital",
  },
  description:
    "Official digital platform for the Leather Garments Association in Pakistan — membership, leadership, events, and technical assistance.",
};

const themeInitScript = `
(function () {
  try {
    var key = 'lga-theme';
    var stored = localStorage.getItem(key);
    var theme = stored === 'light' || stored === 'dark'
      ? stored
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    if (theme === 'dark') document.documentElement.classList.add('dark');
    document.documentElement.style.colorScheme = theme;
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href={apiOrigin} />
        <link rel="dns-prefetch" href={apiOrigin} />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <ThemeProvider>
          <FeedbackProvider>
            <Suspense fallback={<PageLoader fullScreen label="Loading" />}>
              <AppChrome footer={<SiteFooter />}>{children}</AppChrome>
            </Suspense>
          </FeedbackProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

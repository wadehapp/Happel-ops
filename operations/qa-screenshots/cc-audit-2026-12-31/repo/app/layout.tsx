import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./boot-splash.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "ARTEX Data Command Center",
  description: "Private ARTEX Data portfolio, CRM, and ventures command center.",
  applicationName: "ARTEX Data",
  manifest: "/manifest.webmanifest",
  robots: { index: false, follow: false },
  icons: {
    icon: [
      { url: "/icon.svg?v=prism1", type: "image/svg+xml" },
      { url: "/icon-192.png?v=prism1", sizes: "192x192", type: "image/png" },
    ],
    shortcut: [{ url: "/favicon.ico?v=prism1" }],
    apple: [{ url: "/apple-touch-icon.png?v=prism1", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    title: "ARTEX Data",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#F6F8FC",
  width: "device-width",
  initialScale: 1,
};

const BOOT_STYLE = `html,body{background:#f6f8fc}html[data-theme="dark"],html[data-theme="dark"] body{background:#0A101C}#artex-boot-splash{position:fixed;inset:0;z-index:9999;background:#f6f8fc;display:grid;place-items:center}html[data-theme="dark"] #artex-boot-splash{background:#0A101C}html[data-artex-splash="skip"] #artex-boot-splash{display:none!important}`;

const THEME_BOOTSTRAP = `(function(){try{var r=document.documentElement;r.dataset.artexBootStart=String(performance.now());var theme=localStorage.getItem("artex-theme")==="dark"?"dark":"light";r.setAttribute("data-theme",theme);r.setAttribute("data-artex-splash","skip");}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <style id="artex-boot-style" dangerouslySetInnerHTML={{ __html: BOOT_STYLE }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
        <meta name="theme-color" content="#F6F8FC" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="preload"
          as="style"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap"
        />
        <link
          id="artex-fonts"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap"
          rel="stylesheet"
          media="print"
        />
        <script
          id="artex-fonts-onload"
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var l=document.getElementById('artex-fonts');if(!l)return;var show=function(){l.media='all'};if(l.sheet)show();else l.addEventListener('load',show);})();",
          }}
        />
        <noscript>
          <link
            href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap"
            rel="stylesheet"
          />
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}

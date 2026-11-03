import type { Metadata } from "next";
import Script from "next/script";
import "@/styles/tokens.css";
import "@/styles/global.css";
import "@/styles/motion.css";
import "@/styles/admin.css";

export const metadata: Metadata = {
  title: { default: "DANIVIX", template: "%s · DANIVIX" },
  description: "Watch. Enter. Create.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body>{children}</body>
      <Script id="danivix-theme" strategy="beforeInteractive">
        {`try{var theme=localStorage.getItem("danivix-theme");if(theme==="light"||theme==="dark"){document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme}}catch(e){}`}
      </Script>
    </html>
  );
}

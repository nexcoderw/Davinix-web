import type { Metadata } from "next";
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
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

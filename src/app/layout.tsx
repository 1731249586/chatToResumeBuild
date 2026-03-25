import "globals.css";
import { TopNavBar } from "components/TopNavBar";
import { FontsLoader } from "components/fonts/FontsLoader";
import { Analytics } from "@vercel/analytics/react";

export const metadata = {
  title: "AI简历设计助手",
  description:
    "强大的简历制作工具，任何人都可以通过简单的三步创建现代专业简历。",
};

export const viewport = {
  width: "device-width",
  initialScale: 0.5,
  maximumScale: 1,
  userScalable: true,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <TopNavBar />
        <FontsLoader />
        {children}
        <Analytics />
      </body>
    </html>
  );
}

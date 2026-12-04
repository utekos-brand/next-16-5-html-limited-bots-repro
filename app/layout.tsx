import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "htmlLimitedBots + cacheComponents repro",
  description: "Hydration error #418 on Vercel with Next.js 16.5.0",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <footer>Footer rendered by the root layout</footer>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Orion One32, Sector 132 Noida | Commercial Offices, Retail & Studio Suites",
    template: "%s | Orion One32, Sector 132 Noida",
  },
  description:
    "Discover Grade-A IT/ITeS office spaces, European high-street retail, and luxury serviced studio suites at Orion One32, Sector 132, Noida Expressway (UPRERAPRJ960554).",
  icons: {
    icon: "/images/logo/orion-icon.jpg",
    apple: "/images/logo/orion-icon.jpg",
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Manrope:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-white text-[#16202C] antialiased selection:bg-[#0F243E] selection:text-white">
        {children}
      </body>
    </html>
  );
}

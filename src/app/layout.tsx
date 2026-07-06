import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HMS — Healthcare Management System",
  description: "Centralized hospital management for Nigeria",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}

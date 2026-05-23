import type { Metadata } from "next";
import "../styles/globals.css";

export const metadata: Metadata = {
  title: "ATS Resume Optimizer",
  description: "Match your resume to job descriptions and unlock an ATS-friendly rewrite."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

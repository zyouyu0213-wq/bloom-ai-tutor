import type { Metadata } from "next";
import { Epilogue, IBM_Plex_Sans, Noto_Sans_SC } from "next/font/google";
import "./globals.css";

const epilogue = Epilogue({
  subsets: ["latin"],
  weight: ["400", "600", "800"],
  variable: "--font-epilogue",
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-ibm-plex",
  display: "swap",
});

const notoSansSC = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["700", "900"],
  variable: "--font-noto-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bloom AI Tutor — 你的 AI 一对一辅导系统",
  description:
    "基于 Bloom 2 Sigma 理论的 AI 一对一辅导系统。不是提供内容，而是诊断理解深度并自动调整教学强度。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh"
      className={`${epilogue.variable} ${ibmPlexSans.variable} ${notoSansSC.variable}`}
    >
      <body className="font-body antialiased overflow-hidden h-screen">
        <div className="mesh-bg" />
        <div className="relative z-10 h-full">{children}</div>
      </body>
    </html>
  );
}

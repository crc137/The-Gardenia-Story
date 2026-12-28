/*
✨ CoonDev • https://dev.coonlink.com/

 ▄█▄    ████▄ ████▄    ▄   ██▄   ▄███▄      ▄
 █▀ ▀▄  █   █ █   █     █  █  █  █▀   ▀      █
 █   ▀  █   █ █   █ ██   █ █   █ ██▄▄   █     █
 █▄  ▄▀ ▀████ ▀████ █ █  █ █  █  █▄   ▄▀ █    █
 ▀███▀              █  █ █ ███▀  ▀███▀    █  █
                    █   ██                 █▐
                                           ▐
*/

import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
const geistSans = Geist({variable: "--font-geist-sans",subsets: ["latin"]})
const geistMono = Geist_Mono({variable: "--font-geist-mono",subsets: ["latin"]})
export const metadata: Metadata = {title: "Gan A™ — The Gardenia Story",description: "Полноцветная аниме-манга о цифровой гардении, эльфийке-ассистентке и цене одного голосового сообщения."};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en"className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        <link rel="preload" href="/WhoDares-BoldItalic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/WhoDares.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

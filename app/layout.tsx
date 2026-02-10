import React from "react"
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'

import './globals.css'

const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'Алкогол хисоботи - Спиртли ичимликлар',
  description: 'Спиртли ичимликлар ишлаб чикариш ва сотиш хисоботи',
}

export const viewport = {
  themeColor: '#163d22',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="uz">
      <body className={`${inter.variable} font-sans antialiased`}>{children}</body>
    </html>
  )
}

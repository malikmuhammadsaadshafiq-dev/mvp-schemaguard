import type { Metadata } from 'next'
import { Outfit } from 'next/font/google'
import './globals.css'

const outfit = Outfit({ 
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'SchemaGuard - Database Schema Versioning',
  description: 'AI-powered database schema versioning and team collaboration tool',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={outfit.variable}>
      <body className="font-outfit antialiased bg-gradient-to-br from-blue-100 via-indigo-50 to-purple-100 min-h-screen">
        {children}
      </body>
    </html>
  )
}
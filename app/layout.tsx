import type { Metadata } from 'next'
import { Source_Sans_3 } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'

const sourceSans = Source_Sans_3({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
})

export const metadata: Metadata = {
  title: 'PursuitIQ — Bid Intelligence',
  description: 'AI-powered bid intelligence for consulting firms',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className={`${sourceSans.className} h-full`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}

import type { Metadata } from 'next'
import './globals.css'
import { Providers } from './providers'

export const metadata: Metadata = {
  title: 'SORINA — Verified Service Marketplace for Rwanda',
  description:
    'Find trusted, verified service professionals across Rwanda. SORINA connects clients with skilled workers through a transparent trust-score system.',
  keywords: ['Rwanda', 'service marketplace', 'verified workers', 'freelance', 'SORINA'],
  openGraph: {
    title: 'SORINA — Verified Service Marketplace for Rwanda',
    description: 'Connect with verified service professionals across Rwanda.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Jost:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,400;1,500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-sorina-bg text-slate-900 font-sans antialiased">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}

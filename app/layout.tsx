import type { Metadata } from 'next'
import './globals.css'
import { WalletProvider } from './components/WalletProvider'

export const metadata: Metadata = {
  title: 'SplitWise DApp',
  description: 'Expense sharing dApp using SmoothSend SDK for gasless transactions on Aptos',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen">
        <WalletProvider>
          {children}
        </WalletProvider>
      </body>
    </html>
  )
}

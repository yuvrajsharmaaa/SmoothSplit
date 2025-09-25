'use client'

import { useState } from 'react'
import { WalletConnection } from './components/WalletConnection'
import { SplitWiseInterface } from './components/SplitWiseInterface'
import { DemoMode } from './components/DemoMode'
import { useWallet } from '@aptos-labs/wallet-adapter-react'

export default function Home() {
  const { connected } = useWallet()
  const [showDemo, setShowDemo] = useState(false)

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          💸 SplitWise DApp
        </h1>
        <p className="text-lg text-gray-600">
          Split expenses fairly with friends - no gas fees required!
        </p>
        <p className="text-sm text-gray-500 mt-2">
          Powered by SmoothSend SDK on Aptos Testnet
        </p>
      </div>

      {/* Main Content */}
      {showDemo ? (
        <div>
          <div className="text-center mb-6">
            <button
              onClick={() => setShowDemo(false)}
              className="btn-secondary text-sm"
            >
              ← Back to Wallet Mode
            </button>
          </div>
          <DemoMode />
        </div>
      ) : !connected ? (
        <div className="max-w-md mx-auto">
          <div className="card text-center">
            <div className="mb-6">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🤝</span>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Connect Your Wallet
              </h2>
              <p className="text-gray-600 mb-4">
                Connect your Aptos wallet to start splitting expenses with gasless USDC transfers
              </p>
            </div>
            <WalletConnection />
            
            <div className="mt-6 pt-4 border-t">
              <p className="text-sm text-gray-600 mb-3">
                Don't have a wallet? Try the demo version:
              </p>
              <button
                onClick={() => setShowDemo(true)}
                className="btn-primary w-full"
              >
                🚀 Try Demo Mode
              </button>
            </div>
          </div>
        </div>
      ) : (
        <SplitWiseInterface />
      )}

      {/* Features */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="text-center">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-xl">⚡</span>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">No Gas Fees</h3>
          <p className="text-sm text-gray-600">
            Split expenses without worrying about APT gas fees
          </p>
        </div>
        <div className="text-center">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-xl">🧮</span>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">Smart Splitting</h3>
          <p className="text-sm text-gray-600">
            Automatically calculate fair splits and track balances
          </p>
        </div>
        <div className="text-center">
          <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-xl">💰</span>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">Easy Settlements</h3>
          <p className="text-sm text-gray-600">
            Settle debts instantly with USDC transfers
          </p>
        </div>
        <div className="text-center">
          <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-xl">🔒</span>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">Secure</h3>
          <p className="text-sm text-gray-600">
            Built on Aptos blockchain with SDK security
          </p>
        </div>
      </div>

      {/* How it works */}
      <div className="mt-16">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-primary-600">1</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Add Expenses</h3>
            <p className="text-gray-600">
              Create expenses and specify who paid and who should split the cost
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-primary-600">2</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Track Balances</h3>
            <p className="text-gray-600">
              See who owes what and keep track of all your shared expenses
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-primary-600">3</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Settle Up</h3>
            <p className="text-gray-600">
              Pay back friends instantly with gasless USDC transfers
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

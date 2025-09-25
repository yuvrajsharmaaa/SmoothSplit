'use client'

import { useWallet } from '@aptos-labs/wallet-adapter-react'

export function WalletConnection() {
  const { connect, disconnect, connected, account, wallets } = useWallet()

  if (connected && account) {
    return (
      <div className="space-y-4">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-400 rounded-full"></div>
            <span className="text-green-800 font-medium">Connected</span>
          </div>
          <p className="text-green-700 text-sm mt-1 font-mono">
            {account.address.toString().slice(0, 8)}...{account.address.toString().slice(-6)}
          </p>
        </div>
        <button
          onClick={disconnect}
          className="btn-secondary w-full"
        >
          Disconnect Wallet
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-600 mb-4">
        Choose your Aptos wallet to connect:
      </p>
      {wallets.map((wallet) => (
        <button
          key={wallet.name}
          onClick={() => connect(wallet.name)}
          className="w-full flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors"
        >
          <img 
            src={wallet.icon} 
            alt={wallet.name} 
            className="w-8 h-8 rounded"
          />
          <span className="font-medium text-gray-900">{wallet.name}</span>
        </button>
      ))}
      
      {wallets.length === 0 && (
        <div className="text-center py-4">
          <p className="text-gray-500 text-sm">
            No Aptos wallets detected. Please install Petra or another Aptos wallet.
          </p>
          <a 
            href="https://petra.app/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-primary-500 hover:text-primary-600 text-sm underline mt-2 inline-block"
          >
            Install Petra Wallet
          </a>
        </div>
      )}
    </div>
  )
}

'use client'

import { useState } from 'react'
import { useWallet } from '@aptos-labs/wallet-adapter-react'
import { SmoothSendSDK } from '@smoothsend/sdk'
import { Friend } from './FriendsManager'

export interface MoneyTransfer {
  id: string
  from: string
  fromName: string
  to: string
  toName: string
  amount: number
  description: string
  txHash: string
  timestamp: number
  type: 'sent' | 'received'
  status: 'pending' | 'success' | 'failed'
}

interface SendMoneyProps {
  friends: Friend[]
  balance: number
  sdk: SmoothSendSDK
  onTransferComplete: (transfer: MoneyTransfer) => void
  onBalanceUpdate: (newBalance: number) => void
}

export function SendMoney({ friends, balance, sdk, onTransferComplete, onBalanceUpdate }: SendMoneyProps) {
  const { account } = useWallet()
  const [selectedFriend, setSelectedFriend] = useState<string>('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [isSending, setIsSending] = useState(false)

  const handleSendMoney = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedFriend || !amount || !account) return

    const friend = friends.find(f => f.id === selectedFriend)
    if (!friend) return

    const amountValue = parseFloat(amount)
    if (amountValue <= 0 || amountValue > balance) return

    // Confirmation dialog
    if (!confirm(`Are you sure you want to send $${amountValue.toFixed(2)} USDC to ${friend.name}? This will be a real blockchain transaction.`)) {
      return
    }

    setIsSending(true)

    try {
      // Convert amount to micro USDC (6 decimals)
      const amountInMicroUSDC = Math.floor(amountValue * 1_000_000)
      
      // Get transfer quote
      const quote = await sdk.getTransferQuote('aptos-testnet', 'USDC', amountInMicroUSDC)
      
      if (!quote.success) {
        throw new Error('Failed to get transfer quote')
      }

      // Prepare transaction data
      const transferData = {
        fromAddress: account.address.toString(),
        toAddress: friend.address,
        amount: amountInMicroUSDC,
        coinType: quote.coinType,
        relayerFee: quote.relayerFee,
        functionName: 'send_with_fee'
      }

      // Create and sign transaction
      const transactionBytes = await sdk.createTransferTransaction('aptos-testnet', transferData)
      
      if (!transactionBytes.success) {
        throw new Error('Failed to create transaction')
      }

      // Sign transaction with wallet
      const walletResponse = await window.aptos?.signTransaction(transactionBytes.transactionBytes)
      
      if (!walletResponse) {
        throw new Error('Transaction signing failed')
      }

      // Extract signature components
      const signature = walletResponse.signature
      const publicKey = walletResponse.publicKey || account.publicKey?.toString()
      
      if (!signature || !publicKey) {
        throw new Error('Missing signature or public key')
      }

      // Submit signed transaction
      const signedTransferData = {
        transferData: {
          ...transferData,
          transactionBytes: Array.from(transactionBytes.transactionBytes),
          authenticatorBytes: Array.from(walletResponse.authenticator || []),
          publicKey: publicKey
        },
        signature: signature,
        signatureType: 'Ed25519' as const,
        publicKey: publicKey
      }

      const result = await sdk.executeTransfer(signedTransferData, 'aptos-testnet')

      if (!result.success || !result.txHash) {
        throw new Error('Transaction execution failed')
      }

      // Ensure txHash is a string, not an object
      const txHash = typeof result.txHash === 'string' ? result.txHash : String(result.txHash)
      
      console.log('Transaction result:', result)
      console.log('Transaction hash:', txHash)

      const transfer: MoneyTransfer = {
        id: `transfer_${Date.now()}`,
        from: account.address.toString(),
        fromName: 'You',
        to: friend.address,
        toName: friend.name,
        amount: amountValue,
        description: description.trim() || `Money sent to ${friend.name}`,
        txHash,
        timestamp: Date.now(),
        type: 'sent',
        status: 'success'
      }

      onTransferComplete(transfer)

      // Refresh balance from blockchain
      try {
        const balances = await sdk.getBalance('aptos-testnet', account.address.toString(), 'USDC')
        const usdcBalance = balances.find(b => b.symbol === 'USDC') || balances[0]
        onBalanceUpdate(parseFloat(usdcBalance?.balance || '0'))
      } catch (balanceError) {
        console.error('Balance refresh error:', balanceError)
      }

      // Reset form
      setSelectedFriend('')
      setAmount('')
      setDescription('')
      
      alert(`Successfully sent $${amountValue.toFixed(2)} to ${friend.name}!\nTransaction: ${txHash}`)
    } catch (error) {
      console.error('Send money error:', error)
      
      const failedTransfer: MoneyTransfer = {
        id: `transfer_${Date.now()}`,
        from: account.address.toString(),
        fromName: 'You',
        to: friend.address,
        toName: friend.name,
        amount: amountValue,
        description: description.trim() || `Failed transfer to ${friend.name}`,
        txHash: '',
        timestamp: Date.now(),
        type: 'sent',
        status: 'failed'
      }

      onTransferComplete(failedTransfer)
      alert('Failed to send money. Please try again.')
    } finally {
      setIsSending(false)
    }
  }

  const amountValue = parseFloat(amount) || 0
  const isAmountValid = amountValue > 0 && amountValue <= balance
  const selectedFriendData = friends.find(f => f.id === selectedFriend)

  if (friends.length === 0) {
    return (
      <div className="card text-center">
        <div className="py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">💸</span>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No friends to send money to</h3>
          <p className="text-gray-600">Add friends first to send them money directly!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <h3 className="text-xl font-semibold text-gray-900 mb-4">Send Money to Friend</h3>
      
      <form onSubmit={handleSendMoney} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Friend
          </label>
          <select
            value={selectedFriend}
            onChange={(e) => setSelectedFriend(e.target.value)}
            className="input-field"
            required
          >
            <option value="">Choose a friend...</option>
            {friends.map((friend) => (
              <option key={friend.id} value={friend.id}>
                {friend.name} ({friend.address.slice(0, 8)}...{friend.address.slice(-6)})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount (USDC)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            step="0.01"
            min="0"
            max={balance}
            className={`input-field ${!isAmountValid && amount ? 'border-red-300 focus:ring-red-500' : ''}`}
            required
          />
          {!isAmountValid && amount && (
            <p className="text-red-500 text-sm mt-1">
              {amountValue > balance ? `Insufficient balance (max: $${balance.toFixed(2)})` : 'Amount must be greater than 0'}
            </p>
          )}
          <p className="text-xs text-gray-500 mt-1">
            Available balance: ${balance.toFixed(2)} USDC
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description (Optional)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What's this for?"
            className="input-field"
          />
        </div>

        {selectedFriendData && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-semibold">
                  {selectedFriendData.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <p className="font-medium text-blue-900">Sending to: {selectedFriendData.name}</p>
                <p className="text-xs text-blue-700 font-mono">
                  {selectedFriendData.address}
                </p>
              </div>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isSending || !selectedFriend || !isAmountValid || !amount}
          className="btn-primary w-full"
        >
          {isSending ? 'Sending...' : `Send $${amountValue.toFixed(2)} USDC`}
        </button>
      </form>

      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
        <div className="flex items-start space-x-2">
          <span className="text-yellow-600 text-sm">⚠️</span>
          <div className="text-xs text-yellow-800">
            <p className="font-medium">Note:</p>
            <p>This will send money directly to your friend using gasless USDC transfer. Make sure the address is correct!</p>
          </div>
        </div>
      </div>
    </div>
  )
}

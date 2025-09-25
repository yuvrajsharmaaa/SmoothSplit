'use client'

import { useState } from 'react'
import { useWallet } from '@aptos-labs/wallet-adapter-react'
import { SmoothSendSDK } from '@smoothsend/sdk'
import { Friend } from './FriendsManager'

export interface Expense {
  id: string
  description: string
  amount: number
  paidBy: string
  paidByName: string
  splitBetween: string[]
  splitBetweenNames: string[]
  date: number
  settled: boolean
  txHash?: string
}

interface ExpenseFormProps {
  sdk: SmoothSendSDK
  balance: number
  friends: Friend[]
  onExpenseAdded: (expense: Expense) => void
}

export function ExpenseForm({ sdk, balance, friends, onExpenseAdded }: ExpenseFormProps) {
  const { account } = useWallet()
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [participants, setParticipants] = useState('')
  const [selectedFriends, setSelectedFriends] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!account || !description.trim() || !amount) return

    setIsSubmitting(true)
    
    try {
      // Combine selected friends and manual participants
      let splitAddresses: string[] = []
      
      // Add selected friends
      selectedFriends.forEach(friendId => {
        const friend = friends.find(f => f.id === friendId)
        if (friend) {
          splitAddresses.push(friend.address)
        }
      })
      
      // Add manual participants if any
      if (participants.trim()) {
        const manualAddresses = participants.split(',').map(addr => addr.trim()).filter(addr => addr.length > 0)
        splitAddresses = [...splitAddresses, ...manualAddresses]
      }
      
      if (splitAddresses.length === 0) {
        alert('Please add at least one participant (friend or address)')
        return
      }

      // Add the current user to split participants if not already included
      if (!splitAddresses.includes(account.address.toString())) {
        splitAddresses.push(account.address.toString())
      }

      // Expenses are tracked off-chain for splitting purposes
      // Settlement will happen via real transfers when users pay back debts
      // No transaction hash needed for expense creation

      const expense: Expense = {
        id: `expense_${Date.now()}`,
        description: description.trim(),
        amount: parseFloat(amount),
        paidBy: account.address.toString(),
        paidByName: `${account.address.toString().slice(0, 8)}...${account.address.toString().slice(-6)}`,
        splitBetween: splitAddresses,
        splitBetweenNames: splitAddresses.map(addr => {
          if (addr === account.address.toString()) return 'You'
          const friend = friends.find(f => f.address === addr)
          return friend ? friend.name : `${addr.slice(0, 8)}...${addr.slice(-6)}`
        }),
        date: Date.now(),
        settled: false
      }

      onExpenseAdded(expense)
      
      // Reset form
      setDescription('')
      setAmount('')
      setParticipants('')
      setSelectedFriends([])
      
    } catch (error) {
      console.error('Error adding expense:', error)
      alert('Failed to add expense. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const amountValue = parseFloat(amount) || 0
  const isAmountValid = amountValue > 0 && amountValue <= balance

  return (
    <div className="card">
      <h3 className="text-xl font-semibold text-gray-900 mb-4">Add New Expense</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g., Dinner at restaurant"
            className="input-field"
            required
          />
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
            className={`input-field ${!isAmountValid && amount ? 'border-red-300 focus:ring-red-500' : ''}`}
            required
          />
          {!isAmountValid && amount && (
            <p className="text-red-500 text-sm mt-1">
              {amountValue > balance ? 'Insufficient balance' : 'Amount must be greater than 0'}
            </p>
          )}
        </div>

        {/* Friends Selection */}
        {friends.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Friends to Split With (Max 4)
            </label>
            <div className="space-y-2 max-h-32 overflow-y-auto border border-gray-200 rounded-lg p-2">
              {friends.map((friend) => (
                <label key={friend.id} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
                  <input
                    type="checkbox"
                    checked={selectedFriends.includes(friend.id)}
                    disabled={!selectedFriends.includes(friend.id) && selectedFriends.length >= 4}
                    onChange={(e) => {
                      if (e.target.checked) {
                        if (selectedFriends.length < 4) {
                          setSelectedFriends(prev => [...prev, friend.id])
                        }
                      } else {
                        setSelectedFriends(prev => prev.filter(id => id !== friend.id))
                      }
                    }}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-xs text-primary-600 font-semibold">
                        {friend.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="text-sm font-medium">{friend.name}</span>
                    <span className="text-xs text-gray-500 font-mono">
                      {friend.address.slice(0, 8)}...{friend.address.slice(-6)}
                    </span>
                  </div>
                </label>
              ))}
            </div>
            {selectedFriends.length > 0 && (
              <div className="mt-2 space-y-1">
                <p className="text-xs text-green-600">
                  ✓ {selectedFriends.length} friend{selectedFriends.length > 1 ? 's' : ''} selected
                </p>
                {amount && parseFloat(amount) > 0 && (
                  <div className="bg-blue-50 p-2 rounded text-xs">
                    <p className="font-medium text-blue-800">Split Preview:</p>
                    <p className="text-blue-700">
                      Total: ${parseFloat(amount).toFixed(2)} ÷ {selectedFriends.length + 1} people = ${(parseFloat(amount) / (selectedFriends.length + 1)).toFixed(2)} each
                    </p>
                  </div>
                )}
              </div>
            )}
            {selectedFriends.length >= 4 && (
              <p className="text-xs text-orange-600 mt-1">
                Maximum 4 friends reached
              </p>
            )}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Additional Participants (Optional)
          </label>
          <textarea
            value={participants}
            onChange={(e) => setParticipants(e.target.value)}
            placeholder="Enter additional Aptos addresses separated by commas&#10;e.g., 0x123..., 0x456..."
            className="input-field h-16 resize-none"
          />
          <p className="text-xs text-gray-500 mt-1">
            Your address will be automatically included. Add friends above or enter addresses here.
          </p>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !isAmountValid || !description.trim() || (selectedFriends.length === 0 && !participants.trim())}
          className="btn-primary w-full"
        >
          {isSubmitting ? 'Adding Expense...' : 'Add Expense'}
        </button>
      </form>
    </div>
  )
}

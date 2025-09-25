'use client'

import { useState } from 'react'
import * as React from 'react'
import { Friend } from './FriendsManager'
import { ExpenseForm, Expense } from './ExpenseForm'
import { ExpenseList } from './ExpenseList'
import { DebtSummary } from './DebtSummary'
import { SendMoney, MoneyTransfer } from './SendMoney'
import { TransactionHistory } from './TransactionHistory'
import { BalanceDisplay } from './BalanceDisplay'

// Mock account for demo
const mockAccount = {
  address: { toString: () => '0xdemo123456789abcdef' }
}

// Mock SDK for demo
const mockSdk = {
  transfer: async () => 'demo_tx_hash',
  getBalance: async () => [{ symbol: 'USDC', balance: '1250.75' }]
}

export function DemoMode() {
  const [balance] = useState<number>(1250.75)
  const [friends, setFriends] = useState<Friend[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [transfers, setTransfers] = useState<MoneyTransfer[]>([])
  const [activeTab, setActiveTab] = useState<'expenses' | 'debts' | 'friends' | 'send' | 'history'>('friends')

  const handleFriendsUpdate = (updatedFriends: Friend[]) => {
    setFriends(updatedFriends)
  }

  const handleExpenseAdded = (expense: Expense) => {
    setExpenses(prev => [expense, ...prev])
  }

  const handleTransferComplete = (transfer: MoneyTransfer) => {
    setTransfers(prev => [transfer, ...prev])
  }

  const handleSettleExpense = async (expenseId: string) => {
    const expense = expenses.find(e => e.id === expenseId)
    if (!expense) return

    // Simulate settlement
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    setExpenses(prev => prev.map(e => 
      e.id === expenseId 
        ? { ...e, settled: true }
        : e
    ))
    
    alert('Expense settled successfully!')
  }

  const handleSettleDebt = async (creditorAddress: string, amount: number) => {
    // Simulate debt settlement
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    setExpenses(prev => prev.map(expense => {
      const isPayer = expense.paidBy === mockAccount.address.toString()
      const isCreditorPayer = expense.paidBy === creditorAddress
      
      if (!expense.settled && !isPayer && isCreditorPayer) {
        return { ...expense, settled: true }
      }
      return expense
    }))
    
    alert('Debt settled successfully!')
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Demo Mode</h2>
        <p className="text-gray-600">
          Try all features without wallet connection
        </p>
      </div>

      {/* Balance Display */}
      <BalanceDisplay balance={balance} />

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-1 bg-gray-100 p-1 rounded-lg">
        <button
          onClick={() => setActiveTab('friends')}
          className={`flex-1 py-2 px-3 rounded-md text-xs sm:text-sm font-medium transition-colors ${
            activeTab === 'friends'
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          👥 Friends
        </button>
        <button
          onClick={() => setActiveTab('expenses')}
          className={`flex-1 py-2 px-3 rounded-md text-xs sm:text-sm font-medium transition-colors ${
            activeTab === 'expenses'
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          📊 Expenses
        </button>
        <button
          onClick={() => setActiveTab('debts')}
          className={`flex-1 py-2 px-3 rounded-md text-xs sm:text-sm font-medium transition-colors ${
            activeTab === 'debts'
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          💳 Debts
        </button>
        <button
          onClick={() => setActiveTab('send')}
          className={`flex-1 py-2 px-3 rounded-md text-xs sm:text-sm font-medium transition-colors ${
            activeTab === 'send'
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          💸 Send
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-2 px-3 rounded-md text-xs sm:text-sm font-medium transition-colors ${
            activeTab === 'history'
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          📋 History
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'friends' && (
        <div className="max-w-2xl mx-auto">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <h3 className="text-sm font-medium text-yellow-800 mb-2">🚀 Getting Started</h3>
            <ol className="text-xs text-yellow-700 space-y-1">
              <li>1. Add friends here (use any name and address)</li>
              <li>2. Go to Expenses tab to create expenses</li>
              <li>3. Select friends to split costs automatically</li>
              <li>4. View balances and send money</li>
            </ol>
          </div>
          <DemoFriendsManager friends={friends} onFriendsUpdate={handleFriendsUpdate} />
        </div>
      )}

      {activeTab === 'expenses' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <ExpenseForm 
              sdk={mockSdk as any}
              balance={balance}
              friends={friends}
              onExpenseAdded={handleExpenseAdded}
            />
          </div>
          <div>
            <ExpenseList 
              expenses={expenses}
              onSettleExpense={handleSettleExpense}
            />
          </div>
        </div>
      )}

      {activeTab === 'debts' && (
        <div className="max-w-2xl mx-auto">
          <DebtSummary 
            expenses={expenses}
            onSettleDebt={handleSettleDebt}
          />
        </div>
      )}

      {activeTab === 'send' && (
        <div className="max-w-2xl mx-auto">
          <SendMoney 
            friends={friends}
            balance={balance}
            sdk={mockSdk as any}
            onTransferComplete={handleTransferComplete}
          />
        </div>
      )}

      {activeTab === 'history' && (
        <div className="max-w-4xl mx-auto">
          <TransactionHistory 
            transfers={transfers}
            expenses={expenses}
          />
        </div>
      )}
    </div>
  )
}

// Demo Friends Manager Component
function DemoFriendsManager({ friends, onFriendsUpdate }: { friends: Friend[], onFriendsUpdate: (friends: Friend[]) => void }) {
  const [newFriendAddress, setNewFriendAddress] = useState('')
  const [newFriendName, setNewFriendName] = useState('')
  const [isAddingFriend, setIsAddingFriend] = useState(false)

  const handleAddFriend = () => {
    if (!newFriendAddress.trim() || !newFriendName.trim()) {
      alert('Please enter both name and address')
      return
    }
    
    if (newFriendAddress.trim().length < 5) {
      alert('Please enter a valid address')
      return
    }

    // Check if friend already exists
    if (friends.some(f => f.address.toLowerCase() === newFriendAddress.trim().toLowerCase())) {
      alert('This friend is already added!')
      return
    }

    const newFriend: Friend = {
      id: `friend_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      address: newFriendAddress.trim(),
      name: newFriendName.trim(),
      addedDate: Date.now()
    }

    const updatedFriends = [...friends, newFriend]
    onFriendsUpdate(updatedFriends)
    
    // Save to localStorage for demo
    localStorage.setItem('demo_friends', JSON.stringify(updatedFriends))
    
    // Reset form
    setNewFriendAddress('')
    setNewFriendName('')
    setIsAddingFriend(false)
    
    alert(`Friend "${newFriend.name}" added successfully!`)
  }

  const handleRemoveFriend = (friendId: string) => {
    if (confirm('Are you sure you want to remove this friend?')) {
      const updatedFriends = friends.filter(f => f.id !== friendId)
      onFriendsUpdate(updatedFriends)
      localStorage.setItem('demo_friends', JSON.stringify(updatedFriends))
    }
  }

  // Load friends from localStorage on mount
  React.useEffect(() => {
    const savedFriends = localStorage.getItem('demo_friends')
    if (savedFriends) {
      try {
        const friendsList = JSON.parse(savedFriends)
        onFriendsUpdate(friendsList)
      } catch (error) {
        console.error('Error loading demo friends:', error)
      }
    }
  }, [])

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold text-gray-900">Your Friends</h3>
        <button
          onClick={() => setIsAddingFriend(true)}
          className="btn-primary text-sm"
        >
          + Add Friend
        </button>
      </div>

      {/* Add Friend Form */}
      {isAddingFriend && (
        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <h4 className="font-medium text-gray-900 mb-3">Add New Friend</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Friend's Name
              </label>
              <input
                type="text"
                value={newFriendName}
                onChange={(e) => setNewFriendName(e.target.value)}
                placeholder="e.g., Alice, Bob, etc."
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address (can be any format for demo)
              </label>
              <input
                type="text"
                value={newFriendAddress}
                onChange={(e) => setNewFriendAddress(e.target.value)}
                placeholder="e.g., alice@example.com, 0x123..., etc."
                className="input-field text-sm"
              />
            </div>
            <div className="flex space-x-2">
              <button
                onClick={handleAddFriend}
                disabled={!newFriendAddress.trim() || !newFriendName.trim()}
                className="btn-primary flex-1"
              >
                Add Friend
              </button>
              <button
                onClick={() => {
                  setIsAddingFriend(false)
                  setNewFriendAddress('')
                  setNewFriendName('')
                }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Friends List */}
      {friends.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">👥</span>
          </div>
          <h4 className="text-lg font-medium text-gray-900 mb-2">No friends added yet</h4>
          <p className="text-gray-600">Add friends to easily split expenses and send money!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {friends.map((friend) => (
            <div key={friend.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-primary-600 font-semibold">
                    {friend.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{friend.name}</p>
                  <p className="text-xs text-gray-500">
                    {friend.address.length > 20 ? `${friend.address.slice(0, 20)}...` : friend.address}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-500">
                  Added {new Date(friend.addedDate).toLocaleDateString()}
                </span>
                <button
                  onClick={() => handleRemoveFriend(friend.id)}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

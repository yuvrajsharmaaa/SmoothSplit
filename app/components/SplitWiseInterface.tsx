'use client'

import { useState, useEffect } from 'react'
import { useWallet } from '@aptos-labs/wallet-adapter-react'
import { SmoothSendSDK } from '@smoothsend/sdk'
import { ExpenseForm, Expense } from './ExpenseForm'
import { ExpenseList } from './ExpenseList'
import { DebtSummary } from './DebtSummary'
import { BalanceDisplay } from './BalanceDisplay'
import { FriendsManager, Friend } from './FriendsManager'
import { SendMoney, MoneyTransfer } from './SendMoney'
import { TransactionHistory } from './TransactionHistory'

export function SplitWiseInterface() {
  const { account, disconnect } = useWallet()
  const [balance, setBalance] = useState<number>(0)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [friends, setFriends] = useState<Friend[]>([])
  const [transfers, setTransfers] = useState<MoneyTransfer[]>([])
  const [activeTab, setActiveTab] = useState<'expenses' | 'debts' | 'friends' | 'send' | 'history'>('expenses')
  const [sdk] = useState(() => new SmoothSendSDK({
    timeout: 30000,
    retries: 3,
    relayerUrls: {
      aptos: process.env.NEXT_PUBLIC_API_URL || 'https://smoothsendrelayerworking.onrender.com/api/v1/relayer'
    }
  }))

  // Fetch balance on mount
  useEffect(() => {
    const fetchBalance = async () => {
      if (!account?.address) return
      
      try {
        const balances = await sdk.getBalance('aptos-testnet', account.address.toString(), 'USDC')
        const usdcBalance = balances.find(b => b.symbol === 'USDC') || balances[0]
        setBalance(parseFloat(usdcBalance?.balance || '0'))
      } catch (error) {
        console.error('Balance fetch error:', error)
        // Use demo balance for testnet
        setBalance(parseFloat(process.env.NEXT_PUBLIC_DEMO_BALANCE || '1250.75'))
      }
    }
    
    fetchBalance()
  }, [account?.address, sdk])

  // Load data from localStorage
  useEffect(() => {
    if (account?.address) {
      const savedExpenses = localStorage.getItem(`splitwise_expenses_${account.address.toString()}`)
      if (savedExpenses) {
        setExpenses(JSON.parse(savedExpenses))
      }
      
      const savedTransfers = localStorage.getItem(`splitwise_transfers_${account.address.toString()}`)
      if (savedTransfers) {
        setTransfers(JSON.parse(savedTransfers))
      }
    }
  }, [account?.address])

  // Save data to localStorage
  useEffect(() => {
    if (account?.address && expenses.length > 0) {
      localStorage.setItem(`splitwise_expenses_${account.address.toString()}`, JSON.stringify(expenses))
    }
  }, [expenses, account?.address])

  useEffect(() => {
    if (account?.address && transfers.length > 0) {
      localStorage.setItem(`splitwise_transfers_${account.address.toString()}`, JSON.stringify(transfers))
    }
  }, [transfers, account?.address])

  const handleExpenseAdded = (expense: Expense) => {
    setExpenses(prev => [expense, ...prev])
  }

  const handleFriendsUpdate = (updatedFriends: Friend[]) => {
    setFriends(updatedFriends)
  }

  const handleTransferComplete = (transfer: MoneyTransfer) => {
    setTransfers(prev => [transfer, ...prev])
    
    // Update balance if transfer was successful
    if (transfer.status === 'success' && transfer.type === 'sent') {
      setBalance(prev => prev - transfer.amount)
    }
  }

  const handleSettleExpense = async (expenseId: string) => {
    const expense = expenses.find(e => e.id === expenseId)
    if (!expense || !account) return

    const userShare = expense.amount / expense.splitBetween.length
    
    try {
      // For demo purposes, simulate a successful settlement
      const txHash = `demo_settlement_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1500))

      // Mark expense as settled for this user
      setExpenses(prev => prev.map(e => 
        e.id === expenseId 
          ? { ...e, settled: true }
          : e
      ))

      // Update balance
      setBalance(prev => prev - userShare)
      
      alert(`Settlement successful! Transaction: ${txHash}`)
    } catch (error) {
      console.error('Settlement error:', error)
      alert('Settlement failed. Please try again.')
    }
  }

  const handleSettleDebt = async (creditorAddress: string, amount: number) => {
    if (!account) return

    try {
      // For demo purposes, simulate a successful debt settlement
      const txHash = `demo_debt_settlement_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1500))

      // Mark relevant expenses as settled
      setExpenses(prev => prev.map(expense => {
        const sharePerPerson = expense.amount / expense.splitBetween.length
        const isPayer = expense.paidBy === account.address.toString()
        const isCreditorPayer = expense.paidBy === creditorAddress
        
        if (!expense.settled && !isPayer && isCreditorPayer) {
          return { ...expense, settled: true }
        }
        return expense
      }))

      // Update balance
      setBalance(prev => prev - amount)
      
      alert(`Payment successful! Transaction: ${txHash}`)
    } catch (error) {
      console.error('Payment error:', error)
      alert('Payment failed. Please try again.')
    }
  }

  if (!account) return null

  return (
    <div className="space-y-8">
      {/* Header with wallet info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Your Wallet</h2>
          <p className="text-gray-600 font-mono text-sm">
            {account.address.toString().slice(0, 12)}...{account.address.toString().slice(-8)}
          </p>
        </div>
        <button
          onClick={disconnect}
          className="btn-secondary"
        >
          Disconnect
        </button>
      </div>

      {/* Balance Display */}
      <BalanceDisplay balance={balance} />

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-1 bg-gray-100 p-1 rounded-lg">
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
      {activeTab === 'expenses' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Add Expense Form */}
          <div>
            <ExpenseForm 
              sdk={sdk}
              balance={balance}
              friends={friends}
              onExpenseAdded={handleExpenseAdded}
            />
          </div>

          {/* Expense List */}
          <div>
            <ExpenseList 
              expenses={expenses}
              onSettleExpense={handleSettleExpense}
            />
          </div>
        </div>
      ) : activeTab === 'debts' ? (
        <div className="max-w-2xl mx-auto">
          <DebtSummary 
            expenses={expenses}
            onSettleDebt={handleSettleDebt}
          />
        </div>
      ) : activeTab === 'friends' ? (
        <div className="max-w-2xl mx-auto">
          <FriendsManager 
            onFriendsUpdate={handleFriendsUpdate}
          />
        </div>
      ) : activeTab === 'send' ? (
        <div className="max-w-2xl mx-auto">
          <SendMoney 
            friends={friends}
            balance={balance}
            sdk={sdk}
            onTransferComplete={handleTransferComplete}
          />
        </div>
      ) : activeTab === 'history' ? (
        <div className="max-w-4xl mx-auto">
          <TransactionHistory 
            transfers={transfers}
            expenses={expenses}
          />
        </div>
      ) : null}
    </div>
  )
}

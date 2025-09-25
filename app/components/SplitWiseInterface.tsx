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
  const [isSettlingDebt, setIsSettlingDebt] = useState<string>('')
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
        setBalance(0)
      }
    }
    
    fetchBalance()
  }, [account?.address, sdk])

  // Clean up old demo data and load valid data from localStorage
  useEffect(() => {
    if (account?.address) {
      // Clean up old demo data
      const cleanDemoData = (data: any[]): any[] => {
        return data.filter(item => {
          // Remove items with invalid transaction hashes
          if (item.txHash) {
            const txHash = String(item.txHash)
            if (
              txHash.includes('demo_') || 
              txHash.includes('demo') ||
              txHash.includes('[object') ||
              txHash.length < 60 || // Real Aptos tx hashes are longer
              !txHash.startsWith('0x') // Real Aptos tx hashes start with 0x
            ) {
              return false
            }
          }
          return true
        })
      }

      const savedExpenses = localStorage.getItem(`splitwise_expenses_${account.address.toString()}`)
      if (savedExpenses) {
        try {
          const expenses = JSON.parse(savedExpenses)
          const cleanedExpenses = cleanDemoData(expenses)
          setExpenses(cleanedExpenses)
          
          // Update localStorage with cleaned data
          if (cleanedExpenses.length !== expenses.length) {
            localStorage.setItem(`splitwise_expenses_${account.address.toString()}`, JSON.stringify(cleanedExpenses))
          }
        } catch (error) {
          console.error('Error loading expenses:', error)
          setExpenses([])
        }
      }
      
      const savedTransfers = localStorage.getItem(`splitwise_transfers_${account.address.toString()}`)
      if (savedTransfers) {
        try {
          const transfers = JSON.parse(savedTransfers)
          const cleanedTransfers = cleanDemoData(transfers)
          setTransfers(cleanedTransfers)
          
          // Update localStorage with cleaned data
          if (cleanedTransfers.length !== transfers.length) {
            localStorage.setItem(`splitwise_transfers_${account.address.toString()}`, JSON.stringify(cleanedTransfers))
          }
        } catch (error) {
          console.error('Error loading transfers:', error)
          setTransfers([])
        }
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

  const handleClearAllData = () => {
    if (confirm('Are you sure you want to clear all data? This will remove all expenses, transfers, and friends. This action cannot be undone.')) {
      if (account?.address) {
        localStorage.removeItem(`splitwise_expenses_${account.address.toString()}`)
        localStorage.removeItem(`splitwise_transfers_${account.address.toString()}`)
        localStorage.removeItem(`splitwise_friends_${account.address.toString()}`)
        setExpenses([])
        setTransfers([])
        setFriends([])
        alert('All data has been cleared successfully!')
      }
    }
  }

  const handleSettleExpense = async (expenseId: string) => {
    const expense = expenses.find(e => e.id === expenseId)
    if (!expense || !account) return

    const userShare = expense.amount / expense.splitBetween.length
    
    try {
      // Mark expense as settled (no blockchain transaction needed for marking settled)
      setExpenses(prev => prev.map(e => 
        e.id === expenseId 
          ? { ...e, settled: true }
          : e
      ))
      
      alert(`Expense marked as settled!`)
    } catch (error) {
      console.error('Settlement error:', error)
      alert('Settlement failed. Please try again.')
    }
  }

  const handleSettleDebt = async (creditorAddress: string, amount: number) => {
    if (!account) return

    setIsSettlingDebt(creditorAddress)
    
    try {
      // Convert amount to micro USDC (6 decimals)
      const amountInMicroUSDC = Math.floor(amount * 1_000_000)
      
      // Get transfer quote
      const quote = await sdk.getTransferQuote('aptos-testnet', 'USDC', amountInMicroUSDC)
      
      if (!quote.success) {
        throw new Error('Failed to get transfer quote')
      }

      // Prepare transaction data
      const transferData = {
        fromAddress: account.address.toString(),
        toAddress: creditorAddress,
        amount: amountInMicroUSDC,
        coinType: quote.coinType,
        relayerFee: quote.relayerFee,
        functionName: 'send_with_fee'
      }

      // Create transaction
      const transactionBytes = await sdk.createTransferTransaction('aptos-testnet', transferData)
      
      if (!transactionBytes.success) {
        throw new Error('Failed to create transaction')
      }

      // Sign transaction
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
      const txHashString = typeof result.txHash === 'string' ? result.txHash : String(result.txHash)
      
      console.log('Debt settlement result:', result)
      console.log('Transaction hash:', txHashString)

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

      // Add settlement transfer to history
      const creditorName = friends.find(f => f.address === creditorAddress)?.name || 
                          `${creditorAddress.slice(0, 8)}...${creditorAddress.slice(-6)}`
      
      const settlementTransfer: MoneyTransfer = {
        id: `settlement_${Date.now()}`,
        from: account.address.toString(),
        fromName: 'You',
        to: creditorAddress,
        toName: creditorName,
        amount: amount,
        description: `Debt settlement to ${creditorName}`,
        txHash: txHashString,
        timestamp: Date.now(),
        type: 'sent',
        status: 'success'
      }

      setTransfers(prev => [settlementTransfer, ...prev])

      // Refresh balance from blockchain
      try {
        const balances = await sdk.getBalance('aptos-testnet', account.address.toString(), 'USDC')
        const usdcBalance = balances.find(b => b.symbol === 'USDC') || balances[0]
        setBalance(parseFloat(usdcBalance?.balance || '0'))
      } catch (balanceError) {
        // Fallback to manual balance update if refresh fails
        setBalance(prev => prev - amount)
      }
      
      alert(`Payment successful!\nTransaction: ${txHashString}`)
    } catch (error: any) {
      console.error('Payment error:', error)
      alert(`Payment failed: ${error.message}`)
    } finally {
      setIsSettlingDebt('')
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
        <div className="flex gap-2">
          <button
            onClick={handleClearAllData}
            className="btn-secondary text-xs"
            title="Clear all stored data"
          >
            Clear Data
          </button>
          <button
            onClick={disconnect}
            className="btn-secondary"
          >
            Disconnect
          </button>
        </div>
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
            isSettling={isSettlingDebt}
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
            onBalanceUpdate={setBalance}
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

'use client'

import { useWallet } from '@aptos-labs/wallet-adapter-react'
import { MoneyTransfer } from './SendMoney'
import { Expense } from './ExpenseForm'

interface TransactionHistoryProps {
  transfers: MoneyTransfer[]
  expenses: Expense[]
}

type TransactionItem = {
  id: string
  type: 'expense' | 'transfer' | 'settlement'
  description: string
  amount: number
  date: number
  status: 'pending' | 'success' | 'failed' | 'settled'
  counterparty?: string
  counterpartyName?: string
  youOwe?: boolean
  youPaid?: boolean
  details?: string
  txHash?: string
}

export function TransactionHistory({ transfers, expenses }: TransactionHistoryProps) {
  const { account } = useWallet()

  // Convert all transactions to unified format
  const getTransactionItems = (): TransactionItem[] => {
    const items: TransactionItem[] = []

    // Add transfers
    transfers.forEach(transfer => {
      items.push({
        id: transfer.id,
        type: 'transfer',
        description: transfer.description,
        amount: transfer.amount,
        date: transfer.timestamp,
        status: transfer.status,
        counterparty: transfer.type === 'sent' ? transfer.to : transfer.from,
        counterpartyName: transfer.type === 'sent' ? transfer.toName : transfer.fromName,
        youPaid: transfer.type === 'sent',
        details: transfer.type === 'sent' ? `You sent money to ${transfer.toName}` : `${transfer.fromName} sent you money`,
        txHash: transfer.txHash
      })
    })

    // Add expenses
    expenses.forEach(expense => {
      const userShare = expense.amount / expense.splitBetween.length
      const isPayer = expense.paidBy === account?.address.toString()
      
      items.push({
        id: expense.id,
        type: 'expense',
        description: expense.description,
        amount: expense.amount,
        date: expense.date,
        status: expense.settled ? 'settled' : 'pending',
        counterpartyName: isPayer ? 'Group Expense (You Paid)' : expense.paidByName,
        youPaid: isPayer,
        youOwe: !isPayer && !expense.settled,
        details: isPayer 
          ? `You paid $${expense.amount.toFixed(2)}, your share: $${userShare.toFixed(2)}` 
          : `Your share: $${userShare.toFixed(2)} ${expense.settled ? '(settled)' : '(pending)'}`,
        txHash: expense.txHash
      })
    })

    // Sort by date (newest first)
    return items.sort((a, b) => b.date - a.date)
  }

  const transactions = getTransactionItems()

  // Calculate summary stats
  const totalSent = transfers.filter(t => t.type === 'sent' && t.status === 'success').reduce((sum, t) => sum + t.amount, 0)
  const totalReceived = transfers.filter(t => t.type === 'received' && t.status === 'success').reduce((sum, t) => sum + t.amount, 0)
  const totalExpenses = expenses.filter(e => e.paidBy === account?.address.toString()).reduce((sum, e) => sum + e.amount, 0)
  const totalOwed = expenses.filter(e => !e.settled && e.paidBy !== account?.address.toString()).reduce((sum, e) => sum + (e.amount / e.splitBetween.length), 0)

  if (transactions.length === 0) {
    return (
      <div className="card text-center">
        <div className="py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">📋</span>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions yet</h3>
          <p className="text-gray-600">Your transaction history will appear here once you start using the app!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card text-center">
          <p className="text-sm text-gray-600">Total Sent</p>
          <p className="text-lg font-bold text-red-600">${totalSent.toFixed(2)}</p>
        </div>
        <div className="card text-center">
          <p className="text-sm text-gray-600">Total Received</p>
          <p className="text-lg font-bold text-green-600">${totalReceived.toFixed(2)}</p>
        </div>
        <div className="card text-center">
          <p className="text-sm text-gray-600">Expenses Paid</p>
          <p className="text-lg font-bold text-blue-600">${totalExpenses.toFixed(2)}</p>
        </div>
        <div className="card text-center">
          <p className="text-sm text-gray-600">Amount Owed</p>
          <p className="text-lg font-bold text-orange-600">${totalOwed.toFixed(2)}</p>
        </div>
      </div>

      {/* Transaction List */}
      <div className="card">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Transaction History</h3>
        
        <div className="space-y-3">
          {transactions.map((transaction) => (
            <div key={transaction.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      transaction.type === 'expense' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-purple-100 text-purple-800'
                    }`}>
                      {transaction.type === 'expense' ? '🧾 Expense' : '💸 Transfer'}
                    </span>
                    
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      transaction.status === 'success' || transaction.status === 'settled'
                        ? 'bg-green-100 text-green-800'
                        : transaction.status === 'failed'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {transaction.status === 'success' ? 'Completed' : 
                       transaction.status === 'settled' ? 'Settled' :
                       transaction.status === 'failed' ? 'Failed' : 'Pending'}
                    </span>
                  </div>
                  
                  <h4 className="font-semibold text-gray-900">{transaction.description}</h4>
                  <p className="text-sm text-gray-600">{transaction.counterpartyName}</p>
                  <p className="text-xs text-gray-500">{transaction.details}</p>
                </div>
                
                <div className="text-right">
                  <div className={`text-lg font-bold ${
                    transaction.youPaid ? 'text-red-600' : 
                    transaction.youOwe ? 'text-orange-600' : 'text-green-600'
                  }`}>
                    {transaction.youPaid && '-'}
                    {transaction.youOwe && transaction.type === 'expense' && 'owe '}
                    ${transaction.amount.toFixed(2)}
                  </div>
                  <p className="text-xs text-gray-500">
                    {new Date(transaction.date).toLocaleDateString()}
                  </p>
                  {transaction.txHash && 
                   typeof transaction.txHash === 'string' &&
                   !transaction.txHash.includes('demo') && 
                   !transaction.txHash.includes('[object') &&
                   transaction.txHash.length >= 60 && 
                   transaction.txHash.startsWith('0x') && (
                    <a
                      href={`https://explorer.aptoslabs.com/txn/${transaction.txHash}?network=testnet`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary-500 hover:text-primary-600 underline mt-1 block"
                    >
                      View Transaction
                    </a>
                  )}
                </div>
              </div>

              {/* Status indicators */}
              <div className="flex justify-between items-center text-xs">
                <div className="flex space-x-4">
                  {transaction.youPaid && (
                    <span className="text-red-600 font-medium">✓ You Paid</span>
                  )}
                  {transaction.youOwe && (
                    <span className="text-orange-600 font-medium">⚠ You Owe</span>
                  )}
                  {!transaction.youPaid && !transaction.youOwe && transaction.type === 'transfer' && (
                    <span className="text-green-600 font-medium">✓ You Received</span>
                  )}
                </div>
                <span className="text-gray-400">
                  {new Date(transaction.date).toLocaleTimeString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

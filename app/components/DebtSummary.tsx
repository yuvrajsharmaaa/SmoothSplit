'use client'

import { useWallet } from '@aptos-labs/wallet-adapter-react'
import { Expense } from './ExpenseForm'

interface DebtSummaryProps {
  expenses: Expense[]
  onSettleDebt: (creditorAddress: string, amount: number) => void
  isSettling?: string // address of the debt being settled
}

interface DebtBalance {
  address: string
  name: string
  amount: number // positive = they owe you, negative = you owe them
}

export function DebtSummary({ expenses, onSettleDebt, isSettling }: DebtSummaryProps) {
  const { account } = useWallet()

  // Calculate net balances with each person
  const calculateDebts = (): DebtBalance[] => {
    const balances: { [address: string]: { amount: number; name: string } } = {}
    
    expenses.forEach(expense => {
      if (expense.settled) return
      
      const sharePerPerson = expense.amount / expense.splitBetween.length
      const isPayer = expense.paidBy === account?.address.toString()
      
      expense.splitBetween.forEach(participantAddress => {
        if (participantAddress === account?.address.toString()) return
        
        if (!balances[participantAddress]) {
          balances[participantAddress] = {
            amount: 0,
            name: expense.splitBetweenNames[expense.splitBetween.indexOf(participantAddress)] || 
                  `${participantAddress.slice(0, 8)}...${participantAddress.slice(-6)}`
          }
        }
        
        if (isPayer) {
          // You paid, so this person owes you their share
          balances[participantAddress].amount += sharePerPerson
        } else if (expense.paidBy === participantAddress) {
          // This person paid, so you owe them your share
          balances[participantAddress].amount -= sharePerPerson
        }
      })
    })
    
    return Object.entries(balances)
      .map(([address, data]) => ({
        address,
        name: data.name,
        amount: data.amount
      }))
      .filter(debt => Math.abs(debt.amount) >= 0.01) // Filter out tiny amounts
      .sort((a, b) => b.amount - a.amount) // Sort by amount (highest owed to you first)
  }

  const debts = calculateDebts()
  const totalOwedToYou = debts.filter(d => d.amount > 0).reduce((sum, d) => sum + d.amount, 0)
  const totalYouOwe = debts.filter(d => d.amount < 0).reduce((sum, d) => sum + Math.abs(d.amount), 0)
  const netBalance = totalOwedToYou - totalYouOwe

  if (debts.length === 0) {
    return (
      <div className="card text-center">
        <div className="py-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">✅</span>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">All settled up!</h3>
          <p className="text-gray-600">You don't owe anyone, and no one owes you.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <h3 className="text-xl font-semibold text-gray-900 mb-4">Debt Summary</h3>
      
      {/* Net Balance */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-1">Your net balance</p>
          <div className={`text-2xl font-bold ${
            netBalance > 0 ? 'debt-positive' : netBalance < 0 ? 'debt-negative' : 'debt-zero'
          }`}>
            {netBalance > 0 ? '+' : ''}${netBalance.toFixed(2)}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {netBalance > 0 && 'You are owed overall'}
            {netBalance < 0 && 'You owe overall'}
            {netBalance === 0 && 'You are settled up'}
          </p>
        </div>
      </div>

      {/* Individual Debts */}
      <div className="space-y-3">
        {debts.map((debt) => (
          <div key={debt.address} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium text-gray-900">{debt.name}</p>
              <p className="text-xs text-gray-500 font-mono">
                {debt.address.slice(0, 12)}...{debt.address.slice(-8)}
              </p>
            </div>
            
            <div className="text-right">
              <div className={`font-semibold ${
                debt.amount > 0 ? 'debt-positive' : 'debt-negative'
              }`}>
                {debt.amount > 0 ? '+' : ''}${debt.amount.toFixed(2)}
              </div>
              <p className="text-xs text-gray-500">
                {debt.amount > 0 ? 'owes you' : 'you owe'}
              </p>
              
              {debt.amount < 0 && (
                <button
                  onClick={() => {
                    if (confirm(`Are you sure you want to settle $${Math.abs(debt.amount).toFixed(2)} with ${debt.name}? This will send a real USDC transfer.`)) {
                      onSettleDebt(debt.address, Math.abs(debt.amount))
                    }
                  }}
                  disabled={isSettling === debt.address}
                  className="btn-success text-xs mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSettling === debt.address ? (
                    <>
                      <span className="inline-block animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-1"></span>
                      Settling...
                    </>
                  ) : (
                    `Settle $${Math.abs(debt.amount).toFixed(2)}`
                  )}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mt-6 pt-4 border-t">
        <div className="grid grid-cols-2 gap-4 text-center text-sm">
          <div>
            <p className="text-gray-600">You are owed</p>
            <p className="font-semibold text-green-600">${totalOwedToYou.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-gray-600">You owe</p>
            <p className="font-semibold text-red-600">${totalYouOwe.toFixed(2)}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

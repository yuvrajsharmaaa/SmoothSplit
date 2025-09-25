'use client'

import { useWallet } from '@aptos-labs/wallet-adapter-react'
import { Expense } from './ExpenseForm'

interface ExpenseListProps {
  expenses: Expense[]
  onSettleExpense: (expenseId: string) => void
}

export function ExpenseList({ expenses, onSettleExpense }: ExpenseListProps) {
  const { account } = useWallet()

  if (expenses.length === 0) {
    return (
      <div className="card text-center">
        <div className="py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">📊</span>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No expenses yet</h3>
          <p className="text-gray-600">Add your first expense to start splitting costs with friends!</p>
        </div>
      </div>
    )
  }

  const calculateUserShare = (expense: Expense) => {
    return expense.amount / expense.splitBetween.length
  }

  const calculateUserBalance = (expense: Expense) => {
    const userShare = calculateUserShare(expense)
    const isPayer = expense.paidBy === account?.address.toString()
    
    if (isPayer) {
      // User paid, so they are owed (amount - their share)
      return expense.amount - userShare
    } else {
      // User owes their share
      return -userShare
    }
  }

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-gray-900">Recent Expenses</h3>
      
      {expenses.map((expense) => {
        const userBalance = calculateUserBalance(expense)
        const userShare = calculateUserShare(expense)
        const isPayer = expense.paidBy === account?.address.toString()
        
        return (
          <div key={expense.id} className="expense-card">
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900">{expense.description}</h4>
                <p className="text-sm text-gray-600">
                  Paid by {isPayer ? 'You' : expense.paidByName}
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(expense.date).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-gray-900">
                  ${expense.amount.toFixed(2)}
                </div>
                {expense.settled ? (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Settled
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    Pending
                  </span>
                )}
              </div>
            </div>

            <div className="border-t pt-3">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-600">Your share:</span>
                <span className="font-medium">${userShare.toFixed(2)}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Your balance:</span>
                <span className={`font-semibold ${
                  userBalance > 0 ? 'debt-positive' : userBalance < 0 ? 'debt-negative' : 'debt-zero'
                }`}>
                  {userBalance > 0 ? '+' : ''}${userBalance.toFixed(2)}
                  {userBalance > 0 && ' (you are owed)'}
                  {userBalance < 0 && ' (you owe)'}
                  {userBalance === 0 && ' (settled)'}
                </span>
              </div>

              <div className="mt-3">
                <p className="text-xs text-gray-500 mb-2">
                  Split between {expense.splitBetween.length} people:
                </p>
                <div className="flex flex-wrap gap-1">
                  {expense.splitBetweenNames.map((name, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              </div>

              {!expense.settled && !isPayer && userBalance < 0 && (
                <div className="mt-4">
                  <button
                    onClick={() => onSettleExpense(expense.id)}
                    className="btn-success w-full text-sm"
                  >
                    Settle Your Share (${Math.abs(userBalance).toFixed(2)})
                  </button>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

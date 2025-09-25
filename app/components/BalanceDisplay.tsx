'use client'

import { useState, useEffect } from 'react'

interface BalanceDisplayProps {
  balance: number
}

export function BalanceDisplay({ balance }: BalanceDisplayProps) {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setIsLoading(false), 1000)
    return () => clearTimeout(timer)
  }, [balance])

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">USDC Balance</h3>
          <p className="text-sm text-gray-600">Available for expenses</p>
        </div>
        <div className="text-right">
          {isLoading ? (
            <div className="animate-pulse">
              <div className="h-8 w-24 bg-gray-200 rounded"></div>
            </div>
          ) : (
            <div className="text-3xl font-bold text-primary-600">
              ${balance.toFixed(2)}
            </div>
          )}
          <p className="text-sm text-gray-500">USDC</p>
        </div>
      </div>
    </div>
  )
}

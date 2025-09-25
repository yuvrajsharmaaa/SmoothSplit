'use client'

import { useState, useEffect } from 'react'
import { useWallet } from '@aptos-labs/wallet-adapter-react'

export interface Friend {
  id: string
  address: string
  name: string
  addedDate: number
}

interface FriendsManagerProps {
  onFriendsUpdate: (friends: Friend[]) => void
}

export function FriendsManager({ onFriendsUpdate }: FriendsManagerProps) {
  const { account } = useWallet()
  const [friends, setFriends] = useState<Friend[]>([])
  const [newFriendAddress, setNewFriendAddress] = useState('')
  const [newFriendName, setNewFriendName] = useState('')
  const [isAddingFriend, setIsAddingFriend] = useState(false)

  // Load friends from localStorage
  useEffect(() => {
    if (account?.address) {
      try {
        const savedFriends = localStorage.getItem(`splitwise_friends_${account.address.toString()}`)
        if (savedFriends) {
          const friendsList = JSON.parse(savedFriends)
          console.log('Loaded friends from localStorage:', friendsList)
          setFriends(friendsList)
          onFriendsUpdate(friendsList)
        } else {
          console.log('No friends found in localStorage')
          setFriends([])
          onFriendsUpdate([])
        }
      } catch (error) {
        console.error('Error loading friends:', error)
        setFriends([])
        onFriendsUpdate([])
      }
    }
  }, [account?.address])

  // Save friends to localStorage whenever friends change
  useEffect(() => {
    if (account?.address) {
      try {
        console.log('Saving friends to localStorage:', friends)
        localStorage.setItem(`splitwise_friends_${account.address.toString()}`, JSON.stringify(friends))
        onFriendsUpdate(friends)
      } catch (error) {
        console.error('Error saving friends:', error)
      }
    }
  }, [friends, account?.address, onFriendsUpdate])

  const handleAddFriend = () => {
    if (!newFriendAddress.trim() || !newFriendName.trim()) {
      alert('Please enter both name and address')
      return
    }
    
    // For demo purposes, allow any address format (not just Aptos)
    if (newFriendAddress.trim().length < 5) {
      alert('Please enter a valid address')
      return
    }

    // Check if friend already exists
    if (friends.some(f => f.address.toLowerCase() === newFriendAddress.trim().toLowerCase())) {
      alert('This friend is already added!')
      return
    }

    // Check if trying to add self
    if (account && newFriendAddress.trim().toLowerCase() === account.address.toString().toLowerCase()) {
      alert('You cannot add yourself as a friend!')
      return
    }

    const newFriend: Friend = {
      id: `friend_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      address: newFriendAddress.trim(),
      name: newFriendName.trim(),
      addedDate: Date.now()
    }

    console.log('Adding new friend:', newFriend)
    setFriends(prev => {
      const updated = [...prev, newFriend]
      console.log('Updated friends list:', updated)
      return updated
    })
    
    // Reset form
    setNewFriendAddress('')
    setNewFriendName('')
    setIsAddingFriend(false)
    
    alert(`Friend "${newFriend.name}" added successfully!`)
  }

  const handleRemoveFriend = (friendId: string) => {
    if (confirm('Are you sure you want to remove this friend?')) {
      setFriends(prev => prev.filter(f => f.id !== friendId))
    }
  }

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
                Aptos Address
              </label>
              <input
                type="text"
                value={newFriendAddress}
                onChange={(e) => setNewFriendAddress(e.target.value)}
                placeholder="0x..."
                className="input-field font-mono text-sm"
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
                  <p className="text-xs text-gray-500 font-mono">
                    {friend.address.slice(0, 12)}...{friend.address.slice(-8)}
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

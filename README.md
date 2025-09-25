# SplitWise DApp

A decentralized expense sharing application built on Aptos blockchain, similar to Splitwise, using the SmoothSend SDK for gasless USDC transactions.

## Features

- 🤝 **Split Expenses**: Add expenses and automatically split them among participants
- 👥 **Friends Management**: Add friends by name and address for easy expense sharing
- 💸 **Direct Money Transfer**: Send USDC directly to friends with gasless transactions
- 💰 **Smart Balance Tracking**: See exactly who owes what and who has paid
- 📊 **Transaction History**: Complete history showing "You Owe", "You Paid", "You Received" status
- ⚡ **Gasless Transactions**: All settlements without paying APT gas fees using SmoothSend SDK
- 🔒 **Secure**: Built on Aptos blockchain with Petra wallet integration
- 📱 **Responsive**: Works seamlessly on desktop and mobile devices

## How It Works

1. **Add Expenses**: Create expenses specifying the amount, description, and participants
2. **Track Balances**: The app automatically calculates who owes what based on expense splits
3. **Settle Up**: Pay back friends instantly with gasless USDC transfers using SmoothSend

## Technology Stack

- **Frontend**: Next.js 14 with TypeScript and Tailwind CSS
- **Blockchain**: Aptos Testnet
- **Wallet**: Petra Wallet integration
- **Gasless Transactions**: SmoothSend SDK
- **Token**: USDC on Aptos

## Getting Started

### Prerequisites

- Node.js 18+ 
- Petra Wallet browser extension
- Some USDC on Aptos Testnet

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd splitwise-dapp
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3002](http://localhost:3002) in your browser

### Usage

1. **Connect Wallet**: Click "Connect Wallet" and select Petra Wallet

2. **Manage Friends** (👥 Friends tab):
   - Click "Add Friend" to add friends by name and Aptos address
   - View and manage your friends list

3. **Add Expenses** (📊 Expenses tab):
   - Enter expense description (e.g., "Dinner at restaurant")
   - Enter amount in USDC
   - Select friends from checkboxes or add additional addresses
   - Click "Add Expense"

4. **Send Money Directly** (💸 Send tab):
   - Select a friend from dropdown
   - Enter amount to send
   - Add optional description
   - Send USDC directly with gasless transfer

5. **Track Balances** (💳 Debts tab):
   - See net balances with each person
   - View who owes you vs who you owe
   - Settle individual debts with one-click

6. **View History** (📋 History tab):
   - Complete transaction history
   - Clear "You Paid", "You Owe", "You Received" indicators
   - Track all expenses and transfers

## Project Structure

```
splitwise-dapp/
├── app/
│   ├── components/
│   │   ├── WalletProvider.tsx      # Aptos wallet provider
│   │   ├── WalletConnection.tsx    # Wallet connection UI
│   │   ├── BalanceDisplay.tsx      # USDC balance display
│   │   ├── ExpenseForm.tsx         # Add expense form with friends integration
│   │   ├── ExpenseList.tsx         # List of expenses
│   │   ├── DebtSummary.tsx         # Debt tracking and settlement
│   │   ├── FriendsManager.tsx      # Add/remove friends functionality
│   │   ├── SendMoney.tsx           # Direct money transfer to friends
│   │   ├── TransactionHistory.tsx  # Complete transaction history with status
│   │   └── SplitWiseInterface.tsx  # Main app interface with 5 tabs
│   ├── globals.css                 # Global styles
│   ├── layout.tsx                  # App layout
│   └── page.tsx                    # Home page
├── package.json                    # Dependencies
├── tailwind.config.js             # Tailwind configuration
├── tsconfig.json                  # TypeScript configuration
└── README.md                      # This file
```

## Key Components

- **FriendsManager**: Add/remove friends with names and addresses
- **ExpenseForm**: Add new expenses with friends selection + manual addresses
- **ExpenseList**: View all expenses and individual settlements
- **DebtSummary**: Net balance calculation and debt settlement
- **SendMoney**: Direct USDC transfers to friends
- **TransactionHistory**: Complete history with "You Owe/Paid/Received" status
- **SmoothSend Integration**: Gasless USDC transfers for all payments

## Environment Variables

Create a `.env.local` file for custom configuration:

```env
NEXT_PUBLIC_API_URL=https://smoothsendrelayerworking.onrender.com/api/v1/relayer
NEXT_PUBLIC_DEMO_BALANCE=1250.75
```

## SmoothSend SDK Integration

The app uses SmoothSend SDK for gasless transactions:

```typescript
const sdk = new SmoothSendSDK({
  timeout: 30000,
  retries: 3,
  relayerUrls: {
    aptos: 'https://smoothsendrelayerworking.onrender.com/api/v1/relayer'
  }
})
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License

## Support

For support and questions, please refer to the SmoothSend documentation at [docs.smoothsend.xyz](https://docs.smoothsend.xyz)

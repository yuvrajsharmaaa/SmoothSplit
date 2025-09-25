# SplitWise DApp Setup Guide

## Quick Start

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm run dev
   ```

3. **Open Browser**:
   Navigate to [http://localhost:3002](http://localhost:3002)

## Environment Configuration (Optional)

Create a `.env.local` file in the root directory:

```env
# SmoothSend API URL
NEXT_PUBLIC_API_URL=https://smoothsendrelayerworking.onrender.com/api/v1/relayer

# Demo balance for testing (in USDC)
NEXT_PUBLIC_DEMO_BALANCE=1250.75
```

## Prerequisites

- **Petra Wallet**: Install from [petra.app](https://petra.app)
- **Aptos Testnet USDC**: Get testnet USDC from faucets
- **Node.js 18+**: For running the application

## Features

✅ **Expense Splitting**: Add expenses and split them among participants
✅ **Balance Tracking**: See who owes what to whom
✅ **Gasless Settlements**: Use SmoothSend SDK for fee-free USDC transfers
✅ **Petra Wallet Integration**: Secure wallet connection
✅ **Responsive Design**: Works on desktop and mobile

## Usage Flow

1. **Connect Petra Wallet**
2. **Add Expense**: Description, amount, and participant addresses
3. **View Balances**: Check debts and credits in the "Debts & Balances" tab
4. **Settle Up**: Pay debts with one-click gasless transfers

## Architecture

- **Frontend**: Next.js 14 + TypeScript + Tailwind CSS
- **Blockchain**: Aptos Testnet
- **SDK**: SmoothSend for gasless transactions
- **Storage**: Browser localStorage for expense data
- **Wallet**: Petra Wallet integration

## Troubleshooting

- **Wallet not detected**: Install Petra Wallet browser extension
- **Balance shows 0**: Get testnet USDC from Aptos faucets
- **Transaction fails**: Check network connection and wallet balance

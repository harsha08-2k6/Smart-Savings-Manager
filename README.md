# Smart Money Manager - Live Excel Finance Tracker

A full-stack personal finance management application with live Microsoft Excel (OneDrive) integration.

## Features

- **Transaction Management**: Income, Expenses, and Savings with customizable categories
- **Budget Tracking**: Monthly budgets with category-wise limits and alerts
- **Savings Goals**: Create goals with target amounts and track progress
- **Dashboard**: Real-time financial overview with charts and summaries
- **Live Excel Sync**: Automatic synchronization with Microsoft Excel Online via OneDrive
- **Supabase Backend**: PostgreSQL database with Row Level Security and Realtime updates
- **FastAPI Excel Service**: Dedicated service for Microsoft Graph API integration

## Tech Stack

### Frontend
- React 18 + Vite
- React Router for navigation
- Recharts for data visualization
- Lucide React for icons
- date-fns for date formatting
- react-hook-form for form handling
- CSS with custom properties (no Tailwind)

### Backend (Primary)
- Supabase (PostgreSQL + Auth + Realtime)
- Row Level Security for data isolation
- Realtime subscriptions for live updates

### Backend (Excel Sync)
- Python FastAPI
- Microsoft Graph API for OneDrive/Excel integration
- MSAL for OAuth authentication
- Supabase as data source

## Project Structure

```
smart-money-manager/
├── frontend/                 # React + Vite application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API services
│   │   ├── context/         # React contexts (Auth, Theme)
│   │   ├── lib/             # Supabase client
│   │   └── styles/          # CSS styles
│   ├── package.json
│   └── vite.config.js
├── backend_fastapi/         # FastAPI Excel sync service
│   ├── app/
│   │   ├── routers/         # API endpoints
│   │   ├── services/        # Business logic
│   │   ├── dependencies/    # FastAPI dependencies
│   │   └── utils/           # Utilities
│   ├── requirements.txt
│   └── .env.example
├── supabase/                # Supabase database schema
│   └── schema.sql
└── README.md
```

## Prerequisites

- Node.js 18+
- Python 3.10+
- Supabase account
- Microsoft Azure account (for Excel integration)

## Setup Instructions

### 1. Supabase Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the schema from `supabase/schema.sql`
3. Get your project URL and anon key from Settings > API
4. Get your service role key from Settings > API (keep this secret!)

### 2. Microsoft Azure App Registration

1. Go to [Azure Portal](https://portal.azure.com) > App Registrations > New Registration
2. Name: "Smart Money Manager"
3. Redirect URI: `http://localhost:8000/api/excel/callback` (Web)
4. API Permissions: Add `Files.ReadWrite`, `User.Read`, `offline_access`
5. Grant admin consent
6. Create a client secret
6. Copy Client ID and Client Secret

### 3. Frontend Configuration

```bash
cd frontend
cp .env.example .env
```

Edit `.env`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_BASE_URL=http://localhost:8000
```

Install dependencies and start:
```bash

```

### 4. Backend (FastAPI) Configuration

```bash
cd backend_fastapi
cp .env.example .env
```

Edit `.env`:
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
MICROSOFT_CLIENT_ID=your-azure-client-id
MICROSOFT_CLIENT_SECRET=your-azure-client-secret
MICROSOFT_TENANT_ID=common
MICROSOFT_REDIRECT_URI=http://localhost:8000/api/excel/callback
TOKEN_ENCRYPTION_KEY=your-32-byte-encryption-key
FRONTEND_URL=http://localhost:5173
```

Generate a 32-byte encryption key:
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

Install dependencies and start:
```bash
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## Running the Application

1. Start PostgreSQL (handled by Supabase)
2. Start FastAPI backend: `uvicorn app.main:app --reload --port 8000`
3. Start React frontend: `npm run dev` (runs on port 5173)

Access the application at `http://localhost:5173`

## Usage

1. **Register/Login**: Create an account or sign in
2. **Add Transactions**: Use the universal "Add Transaction" button for income, expenses, or savings
3. **Set Budgets**: Create monthly budgets with category limits
4. **Create Savings Goals**: Set targets and track progress
5. **Connect Excel**: Go to Excel Integration page and connect your Microsoft account
6. **Select Workbook**: Choose or create a workbook in OneDrive
7. **Auto Sync**: Transactions automatically sync to Excel
8. **Monitor Sync**: Check sync status and retry failed synchronizations

## Excel Workbook Structure

The application creates these worksheets automatically:

1. **Dashboard** - Financial summaries
2. **Income** - Income transactions
3. **Expenses** - Expense transactions
4. **Savings** - Savings transactions (deposits/withdrawals)
5. **Transactions** - Combined transaction history

## Security

- All user data isolated via Supabase Row Level Security
- Microsoft tokens encrypted using Fernet symmetric encryption
- Supabase service role key only on backend
- JWT tokens validated on each FastAPI request
- No secrets in frontend code

## Testing the Sync Workflow

1. Register a new user and log in
2. Add income: ₹200 | Pocket Money | Father
3. Verify it appears in Supabase and Excel Income worksheet
4. Add expense: ₹150 | Travel | Bus ticket
5. Verify in Supabase and Excel Expenses worksheet
6. Add savings: ₹500 | Travel Savings | Trip fund
7. Verify in Supabase and Excel Savings worksheet
8. Edit a transaction and verify Excel row updates
9. Delete a transaction and verify synchronization
10. Disconnect Excel, add transactions, reconnect and verify sync

## Environment Variables

### Frontend (.env)
```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_API_BASE_URL=http://localhost:8000
```

### Backend (.env)
```env
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
MICROSOFT_CLIENT_ID=
MICROSOFT_CLIENT_SECRET=
MICROSOFT_TENANT_ID=common
MICROSOFT_REDIRECT_URI=http://localhost:8000/api/excel/callback
TOKEN_ENCRYPTION_KEY=
FRONTEND_URL=http://localhost:5173
```

## License

MIT License - feel free to use for personal or commercial projects.
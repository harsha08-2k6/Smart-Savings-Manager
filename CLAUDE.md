# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Smart Money Manager** - A full-stack personal finance management application with live Microsoft Excel (OneDrive) integration using Supabase as the primary backend.

### Tech Stack
- **Frontend**: React.js + Vite, CSS (no Tailwind), Recharts, Axios, React Router, Lucide React, react-hook-form, @supabase/supabase-js
- **Primary Backend**: Supabase (PostgreSQL + Auth + Realtime + RLS)
- **Secondary Backend**: Python FastAPI for Microsoft Excel synchronization
- **Excel Integration**: Microsoft Graph API for OneDrive workbook sync

### Ports
- Frontend: 5173 (Vite dev server)
- FastAPI: 8000
- Supabase: Cloud-hosted (no local port)
- Swagger docs: http://localhost:8000/docs

## Commands

### Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

### Backend (FastAPI - Excel Sync Service)
```bash
cd backend_fastapi
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Full Project Start
```bash
# Terminal 1: Backend (FastAPI)
cd backend_fastapi && uvicorn app.main:app --reload --port 8000

# Terminal 2: Frontend
cd frontend && npm run dev
```

## Architecture

### Project Structure
```
smart-money-manager/
├── frontend/                 # React + Vite application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── ui/          # Base components (Button, Input, Modal, etc.)
│   │   │   ├── layout/      # Layout components (Sidebar, Header, Layout)
│   │   │   ├── forms/       # Form components (TransactionForm, etc.)
│   │   │   └── charts/      # Chart components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API services (Supabase + FastAPI)
│   │   ├── context/         # React contexts (Auth, Theme)
│   │   ├── lib/             # Supabase client
│   │   └── styles/          # CSS styles
│   ├── package.json
│   └── vite.config.js
├── backend_fastapi/         # FastAPI Excel sync service
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── dependencies/    # Supabase auth validation
│   │   ├── routers/         # API endpoints
│   │   │   ├── microsoft_auth.py
│   │   │   ├── excel.py
│   │   │   └── sync.py
│   │   ├── services/        # Business logic
│   │   │   ├── microsoft_graph_service.py
│   │   │   └── sync_service.py
│   │   └── utils/           # Utilities
│   │       └── token_encryption.py
│   ├── requirements.txt
│   └── .env.example
├── supabase/                # Supabase database schema
│   └── schema.sql
└── README.md
```

## Key Requirements

### Supabase Handles
- User registration, login, session management, password recovery
- PostgreSQL database with all financial data
- Realtime subscriptions for live dashboard updates
- Row Level Security (RLS) for user data isolation

### FastAPI Handles
- Microsoft OAuth integration
- Microsoft Graph API communication
- Excel workbook creation and selection
- Excel worksheet initialization
- Transaction synchronization (reliable outbox pattern)
- Synchronization status management

### Authentication Flow
1. Frontend uses Supabase Auth directly (`@supabase/supabase-js`)
2. Supabase issues JWT access tokens
3. Frontend sends Supabase JWT to FastAPI via Authorization header
4. FastAPI validates token using Supabase service role key
5. FastAPI extracts user_id from validated token

### Excel Sync Flow
1. User adds transaction in React → Saved to Supabase (via Supabase client)
2. Frontend calls FastAPI `/api/sync/outbox/process` or adds to sync_outbox table
3. FastAPI background job processes sync_outbox → Calls Microsoft Graph API
4. On success → Mark SYNCED, update last_synced_at
5. On failure → Increment retry_count, schedule retry

## Environment Variables

### Frontend (.env)
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_BASE_URL=http://localhost:8000
```

### Backend (.env)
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

## Azure App Registration
1. Go to Azure Portal → App Registrations → New Registration
2. Name: Smart Money Manager
3. Redirect URI: http://localhost:8000/api/excel/callback (Web)
4. API Permissions: Files.ReadWrite, User.Read, offline_access
5. Grant admin consent
6. Copy Client ID and Client Secret to .env

## Database Schema (Supabase)
Tables with RLS enabled:
- `profiles` - User profile extension
- `categories` - Customizable transaction categories
- `transactions` - All financial transactions
- `budgets` - Monthly budget limits
- `savings_goals` - Savings targets
- `excel_connections` - Microsoft account connections
- `excel_sync_logs` - Synchronization audit trail
- `sync_outbox` - Reliable synchronization queue

## Testing Checklist
- [ ] Register new user and login
- [ ] Add income: ₹200 | Pocket Money | Father → Verify in Supabase & Excel
- [ ] Add expense: ₹150 | Travel | Bus ticket → Verify in Supabase & Excel
- [ ] Add savings: ₹500 | Travel Savings | Trip fund → Verify in Supabase & Excel
- [ ] Edit transaction → Verify Excel row updates
- [ ] Delete transaction → Verify synchronization
- [ ] Disconnect Excel, add transactions, reconnect → Verify sync
- [ ] Two user accounts → Verify data isolation
- [ ] Refresh browser → Verify data persistence
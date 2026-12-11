-- Smart Money Manager Database Schema for Supabase
-- Run this in the Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table (extends auth.users)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Categories table
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('income', 'expense', 'savings')),
    color TEXT DEFAULT '#6366f1',
    icon TEXT,
    is_default BOOLEAN DEFAULT FALSE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on categories
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Categories policies
CREATE POLICY "Users can view own categories" ON categories
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own categories" ON categories
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own categories" ON categories
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own categories" ON categories
    FOR DELETE USING (auth.uid() = user_id AND is_default = FALSE);

-- Indexes for categories
CREATE INDEX idx_categories_user_id ON categories(user_id);
CREATE INDEX idx_categories_type ON categories(transaction_type);

-- Transactions table
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('income', 'expense', 'savings')),
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    description TEXT,
    transaction_date DATE NOT NULL,
    payment_method TEXT,
    savings_transaction_type TEXT CHECK (savings_transaction_type IN ('deposit', 'withdrawal')),
    excel_row_id TEXT,
    sync_status TEXT DEFAULT 'pending' CHECK (sync_status IN ('pending', 'synced', 'failed')),
    last_synced_at TIMESTAMPTZ,
    sync_error TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on transactions
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Transactions policies
CREATE POLICY "Users can view own transactions" ON transactions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own transactions" ON transactions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own transactions" ON transactions
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own transactions" ON transactions
    FOR DELETE USING (auth.uid() = user_id);

-- Indexes for transactions
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_user_date ON transactions(user_id, transaction_date);
CREATE INDEX idx_transactions_user_type_date ON transactions(user_id, transaction_type, transaction_date);
CREATE INDEX idx_transactions_category_id ON transactions(category_id);
CREATE INDEX idx_transactions_sync_status ON transactions(sync_status);

-- Budgets table
CREATE TABLE budgets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    month DATE NOT NULL, -- First day of the month
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    alert_threshold NUMERIC(5, 2) DEFAULT 80.0 CHECK (alert_threshold >= 0 AND alert_threshold <= 100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, category_id, month)
);

-- Enable RLS on budgets
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

-- Budgets policies
CREATE POLICY "Users can view own budgets" ON budgets
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own budgets" ON budgets
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own budgets" ON budgets
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own budgets" ON budgets
    FOR DELETE USING (auth.uid() = user_id);

-- Indexes for budgets
CREATE INDEX idx_budgets_user_id ON budgets(user_id);
CREATE INDEX idx_budgets_month ON budgets(month);

-- Savings Goals table
CREATE TABLE savings_goals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    target_amount NUMERIC(12, 2) NOT NULL CHECK (target_amount > 0),
    current_amount NUMERIC(12, 2) DEFAULT 0.0 CHECK (current_amount >= 0),
    target_date DATE,
    description TEXT,
    is_completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on savings_goals
ALTER TABLE savings_goals ENABLE ROW LEVEL SECURITY;

-- Savings Goals policies
CREATE POLICY "Users can view own savings goals" ON savings_goals
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own savings goals" ON savings_goals
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own savings goals" ON savings_goals
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own savings goals" ON savings_goals
    FOR DELETE USING (auth.uid() = user_id);

-- Indexes for savings_goals
CREATE INDEX idx_savings_goals_user_id ON savings_goals(user_id);

-- Excel Connections table
CREATE TABLE excel_connections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    microsoft_user_id TEXT NOT NULL,
    email TEXT NOT NULL,
    access_token_encrypted BYTEA NOT NULL,
    refresh_token_encrypted BYTEA NOT NULL,
    token_expires_at TIMESTAMPTZ NOT NULL,
    workbook_id TEXT,
    workbook_name TEXT,
    workbook_web_url TEXT,
    income_table_id TEXT,
    expenses_table_id TEXT,
    savings_table_id TEXT,
    transactions_table_id TEXT,
    dashboard_sheet_name TEXT DEFAULT 'Dashboard',
    is_active BOOLEAN DEFAULT TRUE,
    last_sync_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Enable RLS on excel_connections
ALTER TABLE excel_connections ENABLE ROW LEVEL SECURITY;

-- Excel Connections policies
CREATE POLICY "Users can view own excel connection" ON excel_connections
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own excel connection" ON excel_connections
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own excel connection" ON excel_connections
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own excel connection" ON excel_connections
    FOR DELETE USING (auth.uid() = user_id);

-- Excel Sync Logs table
CREATE TABLE excel_sync_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    transaction_id UUID REFERENCES transactions(id) ON DELETE SET NULL,
    operation TEXT NOT NULL CHECK (operation IN ('create', 'update', 'delete')),
    sync_status TEXT DEFAULT 'pending' CHECK (sync_status IN ('pending', 'synced', 'failed')),
    worksheet TEXT NOT NULL,
    excel_row_id TEXT,
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    last_attempt_at TIMESTAMPTZ,
    synced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on excel_sync_logs
ALTER TABLE excel_sync_logs ENABLE ROW LEVEL SECURITY;

-- Excel Sync Logs policies
CREATE POLICY "Users can view own sync logs" ON excel_sync_logs
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sync logs" ON excel_sync_logs
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Indexes for excel_sync_logs
CREATE INDEX idx_sync_logs_user_id ON excel_sync_logs(user_id);
CREATE INDEX idx_sync_logs_user_status ON excel_sync_logs(user_id, sync_status);
CREATE INDEX idx_sync_logs_transaction_id ON excel_sync_logs(transaction_id);

-- Sync Outbox table (for reliable synchronization)
CREATE TABLE sync_outbox (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    operation TEXT NOT NULL CHECK (operation IN ('create', 'update', 'delete')),
    sync_status TEXT DEFAULT 'pending' CHECK (sync_status IN ('pending', 'synced', 'failed')),
    payload JSONB NOT NULL,
    worksheet TEXT NOT NULL,
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 5,
    next_retry_at TIMESTAMPTZ,
    processed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on sync_outbox
ALTER TABLE sync_outbox ENABLE ROW LEVEL SECURITY;

-- Sync Outbox policies
CREATE POLICY "Users can view own sync outbox" ON sync_outbox
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sync outbox" ON sync_outbox
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sync outbox" ON sync_outbox
    FOR UPDATE USING (auth.uid() = user_id);

-- Indexes for sync_outbox
CREATE INDEX idx_sync_outbox_user_id ON sync_outbox(user_id);
CREATE INDEX idx_sync_outbox_user_status ON sync_outbox(user_id, sync_status);
CREATE INDEX idx_sync_outbox_next_retry ON sync_outbox(next_retry_at, sync_status);

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, email)
    VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.email);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user profile creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to initialize default categories for new user
CREATE OR REPLACE FUNCTION public.initialize_default_categories()
RETURNS TRIGGER AS $$
BEGIN
    -- Insert default income categories
    INSERT INTO public.categories (user_id, name, transaction_type, color, icon, is_default, sort_order)
    VALUES
        (NEW.id, 'Salary', 'income', '#10b981', 'briefcase', TRUE, 0),
        (NEW.id, 'Pocket Money', 'income', '#059669', 'gift', TRUE, 1),
        (NEW.id, 'Freelancing', 'income', '#34d399', 'laptop', TRUE, 2),
        (NEW.id, 'Business', 'income', '#6ee7b7', 'building', TRUE, 3),
        (NEW.id, 'Scholarship', 'income', '#a7f3d0', 'graduation-cap', TRUE, 4),
        (NEW.id, 'Gift', 'income', '#d1fae5', 'gift', TRUE, 5),
        (NEW.id, 'Other', 'income', '#6b7280', 'more-horizontal', TRUE, 6);

    -- Insert default expense categories
    INSERT INTO public.categories (user_id, name, transaction_type, color, icon, is_default, sort_order)
    VALUES
        (NEW.id, 'Food', 'expense', '#ef4444', 'utensils', TRUE, 0),
        (NEW.id, 'Travel', 'expense', '#dc2626', 'car', TRUE, 1),
        (NEW.id, 'Shopping', 'expense', '#f87171', 'shopping-bag', TRUE, 2),
        (NEW.id, 'Education', 'expense', '#fca5a5', 'book', TRUE, 3),
        (NEW.id, 'Bills', 'expense', '#fecaca', 'file-text', TRUE, 4),
        (NEW.id, 'Healthcare', 'expense', '#fee2e2', 'heart', TRUE, 5),
        (NEW.id, 'Entertainment', 'expense', '#fef3c7', 'film', TRUE, 6),
        (NEW.id, 'Recharge', 'expense', '#78350f', 'smartphone', TRUE, 7),
        (NEW.id, 'Other', 'expense', '#6b7280', 'more-horizontal', TRUE, 8);

    -- Insert default savings categories
    INSERT INTO public.categories (user_id, name, transaction_type, color, icon, is_default, sort_order)
    VALUES
        (NEW.id, 'Bank Savings', 'savings', '#3b82f6', 'bank', TRUE, 0),
        (NEW.id, 'Emergency Fund', 'savings', '#2563eb', 'shield', TRUE, 1),
        (NEW.id, 'Travel Savings', 'savings', '#60a5fa', 'plane', TRUE, 2),
        (NEW.id, 'Investment', 'savings', '#93c5fd', 'trending-up', TRUE, 3),
        (NEW.id, 'Personal Savings', 'savings', '#bfdbfe', 'piggy-bank', TRUE, 4),
        (NEW.id, 'Other', 'savings', '#6b7280', 'more-horizontal', TRUE, 5);

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for default categories initialization
DROP TRIGGER IF EXISTS on_user_categories_init ON auth.users;
CREATE TRIGGER on_user_categories_init
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.initialize_default_categories();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_budgets_updated_at BEFORE UPDATE ON budgets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_savings_goals_updated_at BEFORE UPDATE ON savings_goals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_excel_connections_updated_at BEFORE UPDATE ON excel_connections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
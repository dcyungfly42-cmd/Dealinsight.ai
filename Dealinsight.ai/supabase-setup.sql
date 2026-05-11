-- Run this in your Supabase SQL editor to set up the database

-- Deals table
create table if not exists deals (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  address text not null,
  arv numeric,
  repair_cost numeric,
  mao numeric,
  profit numeric,
  profit_margin numeric,
  score integer,
  repair_level text,
  sqft integer,
  beds integer,
  baths numeric,
  state text,
  notes text,
  comps jsonb,
  created_at timestamptz default now()
);

-- Subscribers table (email capture)
create table if not exists subscribers (
  id uuid default gen_random_uuid() primary key,
  email text unique not null,
  created_at timestamptz default now()
);

-- Row Level Security: users can only see their own deals
alter table deals enable row level security;

create policy "Users can read own deals"
  on deals for select using (auth.uid() = user_id);

create policy "Users can insert own deals"
  on deals for insert with check (auth.uid() = user_id);

create policy "Users can delete own deals"
  on deals for delete using (auth.uid() = user_id);

-- Subscribers RLS (service role only)
alter table subscribers enable row level security;

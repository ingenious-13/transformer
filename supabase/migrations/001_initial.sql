-- Inquiries table
create table public.inquiries (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text not null,
  message text not null,
  status text default 'new' check (status in ('new', 'read', 'replied')),
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Projects table (Portfolio CMS)
create table public.projects (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text not null,
  tags text[] default '{}',
  image_url text,
  live_url text,
  github_url text,
  featured boolean default false,
  order_index integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Analytics events table
create table public.analytics_events (
  id uuid default gen_random_uuid() primary key,
  event_type text not null,
  page text not null,
  metadata jsonb default '{}',
  session_id text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Row Level Security
alter table public.inquiries enable row level security;
alter table public.projects enable row level security;
alter table public.analytics_events enable row level security;

-- Policies
create policy "Anyone can submit inquiry" on public.inquiries for insert with check (true);
create policy "Anyone can read projects" on public.projects for select using (true);
create policy "Anyone can insert analytics" on public.analytics_events for insert with check (true);
create policy "Admins can do everything on inquiries" on public.inquiries for all using (auth.role() = 'authenticated');
create policy "Admins can manage projects" on public.projects for all using (auth.role() = 'authenticated');

-- ============================================================================
-- Vista Media Platform — Supabase PostgreSQL Schema & Row Level Security
-- Run this script in your Supabase Project -> SQL Editor
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Admin Allowlist Table (strict admin-only write enforcement)
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Helper function used inside RLS policies
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

drop policy if exists "Admins can view own admin record" on public.admin_users;
create policy "Admins can view own admin record"
  on public.admin_users
  for select
  to authenticated
  using (user_id = auth.uid());

-- Automatic updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. Articles Table (Newsroom & Review Articles)
-- ----------------------------------------------------------------------------
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null check (category in ('Markets', 'Regulation', 'Infrastructure', 'Research', 'Reviews')),
  excerpt text not null,
  content text not null,
  cover_image text,
  image_caption text,
  author text not null default 'Vista Editorial Team',
  read_time text not null default '4 min read',
  is_featured boolean not null default false,
  is_published boolean not null default true,
  published_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_articles_updated_at on public.articles;
create trigger trg_articles_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();

create index if not exists idx_articles_published_at on public.articles (published_at desc);
create index if not exists idx_articles_category on public.articles (category);

alter table public.articles enable row level security;

drop policy if exists "Public can read published articles" on public.articles;
create policy "Public can read published articles"
  on public.articles
  for select
  using (is_published = true or public.is_admin());

drop policy if exists "Admins can insert articles" on public.articles;
create policy "Admins can insert articles"
  on public.articles
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update articles" on public.articles;
create policy "Admins can update articles"
  on public.articles
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete articles" on public.articles;
create policy "Admins can delete articles"
  on public.articles
  for delete
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. Referral Codes Table
-- ----------------------------------------------------------------------------
create table if not exists public.referral_codes (
  id uuid primary key default gen_random_uuid(),
  exchange_name text not null,
  slug text unique not null,
  code text not null,
  bonus_text text not null,
  fee_discount numeric(5,2) not null default 0,
  category text not null default 'Spot Exchanges' check (category in ('OTC Desks', 'Spot Exchanges', 'Derivatives', 'Custody')),
  headline text not null default '',
  description text not null default '',
  min_deposit text not null default '$100',
  eligibility text not null default 'New verified accounts',
  max_bonus_usd integer not null default 0,
  affiliate_url text not null check (affiliate_url ~ '^https?://'),
  valid_until date not null,
  is_active boolean not null default true,
  is_featured boolean not null default false,
  clicks_count integer not null default 0 check (clicks_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_referral_codes_updated_at on public.referral_codes;
create trigger trg_referral_codes_updated_at
  before update on public.referral_codes
  for each row execute function public.set_updated_at();

create index if not exists idx_referral_codes_active on public.referral_codes (is_active, is_featured);

alter table public.referral_codes enable row level security;

drop policy if exists "Public can read active referral codes" on public.referral_codes;
create policy "Public can read active referral codes"
  on public.referral_codes
  for select
  using (is_active = true or public.is_admin());

drop policy if exists "Admins can insert referral codes" on public.referral_codes;
create policy "Admins can insert referral codes"
  on public.referral_codes
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update referral codes" on public.referral_codes;
create policy "Admins can update referral codes"
  on public.referral_codes
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete referral codes" on public.referral_codes;
create policy "Admins can delete referral codes"
  on public.referral_codes
  for delete
  to authenticated
  using (public.is_admin());

-- Safe atomic click counter RPC (prevents anonymous users from editing offer data)
create or replace function public.increment_referral_clicks(row_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_count integer;
begin
  update public.referral_codes
  set clicks_count = clicks_count + 1
  where id = row_id and is_active = true
  returning clicks_count into new_count;

  return coalesce(new_count, 0);
end;
$$;

grant execute on function public.increment_referral_clicks(uuid) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 4. OTC Desks Table
-- ----------------------------------------------------------------------------
create table if not exists public.otc_desks (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  rank integer not null default 1,
  monogram text not null default 'OT',
  accent_bg text not null default 'bg-[#0f172a]',
  tagline text not null default '',
  best_for text not null default '',
  founded integer not null check (founded >= 1990 and founded <= 2100),
  headquarters text not null default '',
  supported_cryptos integer not null default 100 check (supported_cryptos >= 0),
  supported_cryptos_label text not null default '100+',
  fees_spread text not null,
  spread_bps_sort integer not null default 15,
  min_trade text not null,
  min_trade_usd_sort integer not null default 100000,
  settlement_speed text not null,
  regulation text not null default '',
  summary text not null default '',
  detailed_review jsonb not null default '[]'::jsonb,
  pros jsonb not null default '[]'::jsonb,
  cons jsonb not null default '[]'::jsonb,
  trading_conditions jsonb not null default '[]'::jsonb,
  affiliate_url text not null check (affiliate_url ~ '^https?://'),
  referral_code_id uuid references public.referral_codes(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_otc_desks_updated_at on public.otc_desks;
create trigger trg_otc_desks_updated_at
  before update on public.otc_desks
  for each row execute function public.set_updated_at();

create index if not exists idx_otc_desks_rank on public.otc_desks (rank asc);

alter table public.otc_desks enable row level security;

drop policy if exists "Public can read otc desks" on public.otc_desks;
create policy "Public can read otc desks"
  on public.otc_desks
  for select
  using (true);

drop policy if exists "Admins can insert otc desks" on public.otc_desks;
create policy "Admins can insert otc desks"
  on public.otc_desks
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update otc desks" on public.otc_desks;
create policy "Admins can update otc desks"
  on public.otc_desks
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete otc desks" on public.otc_desks;
create policy "Admins can delete otc desks"
  on public.otc_desks
  for delete
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. Initial Seed Instructions
-- After creating your first admin user in Supabase Auth -> Users, run:
--
--   insert into public.admin_users (user_id, email)
--   select id, email from auth.users where email = 'admin@yourdomain.com'
--   on conflict (user_id) do nothing;
--
-- Optional sample seed rows for quick onboarding:
-- ----------------------------------------------------------------------------

insert into public.referral_codes (
  exchange_name, slug, code, bonus_text, fee_discount, category,
  headline, description, min_deposit, eligibility, max_bonus_usd,
  affiliate_url, valid_until, is_active, is_featured, clicks_count
) values
  ('Kraken OTC & Pro', 'kraken-otc', 'VISTAOTC20', '20% Fee Rebate', 20, 'OTC Desks',
   '20% Spot & OTC Rebate + Priority Onboarding',
   'Lower maker/taker execution costs during your first 90 days and receive dedicated relationship manager assignment for $100k+ block inquiries.',
   '$1,000', 'New personal Pro & corporate accounts', 1000,
   'https://www.kraken.com/institutions/otc?ref=VISTAOTC20', '2027-06-30', true, true, 148),
  ('Coinbase Prime', 'coinbase-prime', 'VISTAPRIME', '60d Zero Custody', 100, 'OTC Desks',
   'Waived Cold-Storage Custody Fees for 60 Days',
   'Institutional corporate treasury accounts skip initial vault onboarding charges and enjoy complimentary multi-approver governance setup.',
   '$50,000', 'Verified US & EU institutional entities', 2500,
   'https://www.coinbase.com/prime?ref=VISTAPRIME', '2027-05-31', true, true, 94),
  ('BitGo Prime', 'bitgo-prime', 'VISTACUSTODY', '$500 Fee Credit', 15, 'Custody',
   '$500 OTC Execution Fee Credit on Multi-Sig Vaults',
   'Offset execution costs across your opening institutional trades settling natively inside BitGo''s regulated cold-storage custody network.',
   '$100,000', 'Corporate & family office accounts', 500,
   'https://www.bitgo.com/services/prime?ref=VISTACUSTODY', '2027-04-30', true, false, 63),
  ('Gemini eOTC', 'gemini-eotc', 'VISTAGEM15', '$150 BTC Bonus', 10, 'Spot Exchanges',
   '$150 BTC Welcome Credit on ActiveTrader',
   'Receive $150 credited in Bitcoin after trading $5,000 within 30 days on Gemini ActiveTrader or the $10k-minimum eOTC web desk.',
   '$500', 'US, UK, EU & Singapore residents', 150,
   'https://www.gemini.com/institutions?ref=VISTAGEM15', '2027-07-15', true, false, 81)
on conflict (slug) do nothing;

insert into public.articles (
  slug, title, category, excerpt, content, cover_image, image_caption, author, read_time, is_featured, is_published, published_at
) values
  ('singapore-institutional-custody-2027',
   'Singapore Expands Institutional Digital Asset Custody Framework for 2027',
   'Regulation',
   'Updated MAS licensing rules streamline segregated cold-storage approvals for regional banks and global OTC liquidity providers operating across APAC.',
   E'The Monetary Authority of Singapore has published finalized technical standards governing segregated institutional digital asset custody.\n\nUnder the revised regime, qualified custodians may integrate multi-party computation (MPC) signing policies provided continuous independent proof-of-reserves attestations remain publicly auditable.',
   '/src/assets/images/news_institutional_custody_1798656665327.jpg',
   'Financial district skyline in Singapore, where MAS-licensed custody volumes climbed steadily through 2026.',
   'Elena Kovacs', '4 min read', true, true, '2026-12-28T09:00:00Z'),
  ('corporate-treasuries-stablecoin-settlement',
   'Corporate Treasuries Shift Cross-Border FX Settlement Toward T+0 Stablecoin Rails',
   'Infrastructure',
   'Survey data from 140 mid-market CFOs highlights growing reliance on regulated USD stablecoins to eliminate weekend wire cut-off delays.',
   E'More than a third of surveyed multinational finance teams managing $50 million to $500 million in annual cross-border vendor payouts now pilot regulated USD stablecoin settlement through OTC prime desks.\n\nThe shift is driven less by speculative crypto exposure and more by working capital efficiency across holidays and weekend banking corridors.',
   '/src/assets/images/news_stablecoin_settlement_1798656666184.jpg',
   'Treasury desks increasingly pair traditional banking wires with regulated stablecoin rails to bridge weekend gaps.',
   'Marcus Halstead', '5 min read', false, true, '2026-12-26T09:00:00Z')
on conflict (slug) do nothing;

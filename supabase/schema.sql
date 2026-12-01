-- 인하공전 마켓 (InhaTC Market) Supabase PostgreSQL Schema
-- 스키마 불일치 없이 즉시 연동되는 통합 테이블, 권한(GRANT), RLS 및 초기 시드 SQL

create extension if not exists "pgcrypto";

-- 1. 재학생 프로필 (my inha.png / onboarding.png)
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  nickname text not null,
  department text not null default '컴퓨터정보과',
  admission_year text not null default '23학번',
  student_id text,
  verified boolean not null default true,
  verification_method text not null default 'webmail',
  avatar_url text,
  manner_gpa numeric(3,2) not null default 4.35,
  manner_grade text not null default 'A+ 우수학우',
  selling_count integer not null default 6,
  completed_count integer not null default 14,
  response_rate integer not null default 98,
  avg_response_text text not null default '평균 응답 5분 이내',
  free_periods text[] not null default array['화 오후 풀공강', '월 3-4교시 (12:00-14:00)', '수 점심시간 (12-1시)'],
  created_at timestamptz not null default now()
);

-- 2. 마켓 매물 (home market.png / ditails.png / enroll.png)
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references public.profiles(id) on delete set null,
  seller_name text not null,
  seller_department text not null,
  seller_year text not null,
  seller_manner_gpa numeric(3,2) not null default 4.40,
  seller_trade_count integer not null default 18,
  seller_avatar_url text,
  title text not null,
  description text not null,
  category text not null default '전공 서적',
  department text not null default '컴퓨터정보과',
  price integer not null default 0,
  original_price integer,
  is_free boolean not null default false,
  condition_label text not null default '상태 최상',
  status text not null default 'selling', -- 'selling' | 'reserved' | 'sold'
  urgent_label text,
  image_urls text[] not null default '{}',
  preferred_locations text[] not null default '{}',
  preferred_times text[] not null default '{}',
  quick_location_label text not null default '7호관 종합실습관 앞 직거래',
  has_notes boolean not null default false,
  is_verified_textbook boolean not null default true,
  instant_trade_today boolean not null default true,
  cart_count integer not null default 0,
  likes_count integer not null default 0,
  chats_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3. 매물 찜하기 (home market.png / ditails.png)
create table if not exists public.listing_likes (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  user_id uuid not null,
  created_at timestamptz not null default now(),
  unique(listing_id, user_id)
);

-- 4. 인하 에스크로 직거래 예약 (ditails.png)
create table if not exists public.escrow_reservations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  buyer_id uuid not null,
  seller_id uuid not null,
  amount integer not null,
  safe_zone text not null,
  status text not null default 'reserved', -- 'reserved' | 'completed' | 'cancelled'
  created_at timestamptz not null default now()
);

-- 5. 1:1 공강 직거래 채팅방 (chat.png)
create table if not exists public.chat_rooms (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references public.listings(id) on delete cascade,
  buyer_id uuid not null,
  seller_id uuid not null,
  partner_name text not null,
  partner_department text not null,
  partner_year text not null,
  partner_gpa numeric(3,2) not null default 4.40,
  partner_avatar_url text,
  matched_slot text not null default '화요일 3교시 쉬는시간 (11:50 ~ 12:15)',
  matched_location text not null default '인하공전 7호관 종합실습관 1층 로비 자판기 앞',
  is_confirmed boolean not null default false,
  trade_status text not null default '예약중',
  updated_at timestamptz not null default now()
);

-- 6. 1:1 채팅 메시지 (chat.png)
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.chat_rooms(id) on delete cascade,
  sender_id uuid not null,
  sender_role text not null default 'me', -- 'me' | 'partner' | 'system'
  content text not null,
  message_type text not null default 'text', -- 'text' | 'location' | 'schedule_confirm'
  location_name text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 7. 학과 동기 거래 후기 및 신뢰 평가 (my inha.png)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references public.listings(id) on delete set null,
  reviewee_id uuid not null,
  reviewer_label text not null,
  reviewer_dept_badge text not null,
  rating integer not null default 5,
  trade_location text not null,
  comment text not null,
  item_summary text,
  trust_tags text[] not null default '{}',
  time_ago_label text not null default '3일 전 거래',
  created_at timestamptz not null default now()
);

-- 권한 부여 (anon & authenticated 모두 즉시 조회/연동 가능하도록 설정)
grant usage on schema public to anon, authenticated;
grant all on public.profiles to anon, authenticated;
grant all on public.listings to anon, authenticated;
grant all on public.listing_likes to anon, authenticated;
grant all on public.escrow_reservations to anon, authenticated;
grant all on public.chat_rooms to anon, authenticated;
grant all on public.chat_messages to anon, authenticated;
grant all on public.reviews to anon, authenticated;

-- RLS 활성화 및 개발/데모용 정책 (필요시 auth.uid() 기반으로 강화 가능)
alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.listing_likes enable row level security;
alter table public.escrow_reservations enable row level security;
alter table public.chat_rooms enable row level security;
alter table public.chat_messages enable row level security;
alter table public.reviews enable row level security;

drop policy if exists "Allow all profiles" on public.profiles;
create policy "Allow all profiles" on public.profiles for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow all listings" on public.listings;
create policy "Allow all listings" on public.listings for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow all listing_likes" on public.listing_likes;
create policy "Allow all listing_likes" on public.listing_likes for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow all escrow_reservations" on public.escrow_reservations;
create policy "Allow all escrow_reservations" on public.escrow_reservations for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow all chat_rooms" on public.chat_rooms;
create policy "Allow all chat_rooms" on public.chat_rooms for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow all chat_messages" on public.chat_messages;
create policy "Allow all chat_messages" on public.chat_messages for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow all reviews" on public.reviews;
create policy "Allow all reviews" on public.reviews for all to anon, authenticated using (true) with check (true);

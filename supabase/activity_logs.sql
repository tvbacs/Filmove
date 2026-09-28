-- =========================================================================
-- BẢNG NHẬT KÝ HOẠT ĐỘNG (ACTIVITY LOGS) - CHO ADMIN DASHBOARD
-- Chạy file này trong Supabase SQL Editor
-- =========================================================================

-- Tạo bảng activity_logs
create table if not exists public.activity_logs (
  id text primary key,                          -- act_<timestamp>_<random>
  type text not null,                           -- WATCH_MOVIE | LOGIN | REGISTER | CHECK_IN | PAGE_VIEW
  username text not null default 'guest',
  nickname text,
  email text,
  avatar text,
  movie_slug text,
  movie_title text,
  episode_number integer,
  details text,
  device text default 'Desktop',
  ip_country text,
  logged_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Index để query nhanh
create index if not exists idx_activity_logs_logged_at on public.activity_logs(logged_at desc);
create index if not exists idx_activity_logs_username  on public.activity_logs(username);
create index if not exists idx_activity_logs_type      on public.activity_logs(type);

-- Bật RLS
alter table public.activity_logs enable row level security;

-- Policy: Ai cũng có thể INSERT (ghi log khi xem phim, login...)
create policy "Anyone can insert activity log"
  on public.activity_logs for insert
  with check (true);

-- Policy: Chỉ Admin mới đọc được (dùng email admin hardcode)
-- Thay 'bactrv.52@gmail.com' nếu admin email khác
create policy "Only admin can read activity logs"
  on public.activity_logs for select
  using (
    (select email from auth.users where id = auth.uid()) = 'bactrv.52@gmail.com'
    OR auth.uid() IS NULL  -- service role bypass
  );

-- Policy: Chỉ Admin xóa được
create policy "Only admin can delete activity logs"
  on public.activity_logs for delete
  using (
    (select email from auth.users where id = auth.uid()) = 'bactrv.52@gmail.com'
  );

-- Tự động dọn log cũ hơn 30 ngày (chạy theo cron hoặc thủ công)
-- DELETE FROM public.activity_logs WHERE logged_at < now() - interval '30 days';

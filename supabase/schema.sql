-- =========================================================================
-- FILMOVE SUPABASE POSTGRESQL DATABASE SCHEMA
-- =========================================================================

-- 1. BẢNG HỒ SƠ NGƯỜI DÙNG & TU TIÊN (PROFILES)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  nickname text default 'Đạo Hữu Vô Danh',
  avatar text default 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  avatar_frame_id text default 'di-hoa',
  cultivation_exp integer default 100,
  selected_system_id text default 'dau-pha',
  daily_checkin_date date,
  consecutive_checkin_days integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tự động tạo profile khi người dùng đăng ký tài khoản mới qua Supabase Auth
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, nickname, avatar)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'nickname', 'Đạo Hữu Vô Danh'),
    coalesce(new.raw_user_meta_data->>'avatar', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80')
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. BẢNG LỊCH SỬ XEM PHIM (WATCH HISTORY)
create table if not exists public.watch_history (
  id bigserial primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  movie_id text not null,
  movie_slug text not null,
  movie_title text not null,
  poster_url text,
  episode_number integer not null default 1,
  current_time_seconds integer not null default 0,
  duration_seconds integer not null default 0,
  last_watched_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, movie_slug, episode_number)
);

create index if not exists idx_watch_history_user on public.watch_history(user_id, last_watched_at desc);

-- 3. BẢNG DANH SÁCH PHIM YÊU THÍCH / THEO DÕI (WATCHLIST)
create table if not exists public.watchlist (
  id bigserial primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  movie_id text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, movie_id)
);

create index if not exists idx_watchlist_user on public.watchlist(user_id);

-- 4. BẢNG BÌNH LUẬN & ĐÀM ĐẠO (COMMENTS)
create table if not exists public.comments (
  id bigserial primary key,
  movie_slug text not null,
  episode_number integer not null default 1,
  user_id uuid references public.profiles(id) on delete cascade not null,
  user_name text not null,
  user_avatar text,
  avatar_frame_id text default 'di-hoa',
  cultivation_tier text default 'Luyện Khí Kỳ',
  content text not null,
  likes integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_comments_movie_ep on public.comments(movie_slug, episode_number, created_at desc);

-- 5. BẢNG LƯỢT THÍCH BÌNH LUẬN (COMMENT LIKES)
create table if not exists public.comment_likes (
  user_id uuid references public.profiles(id) on delete cascade not null,
  comment_id bigint references public.comments(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (user_id, comment_id)
);

-- =========================================================================
-- BẬT ROW LEVEL SECURITY (RLS - BẢO MẬT DỮ LIỆU TỪNG USER)
-- =========================================================================
alter table public.profiles enable row level security;
alter table public.watch_history enable row level security;
alter table public.watchlist enable row level security;
alter table public.comments enable row level security;
alter table public.comment_likes enable row level security;

-- Policies cho Profiles
create policy "Mọi người đều có thể xem profiles" on public.profiles for select using (true);
create policy "Người dùng có thể cập nhật profile của mình" on public.profiles for update using (auth.uid() = id);

-- Policies cho Watch History
create policy "Người dùng chỉ xem lịch sử của mình" on public.watch_history for select using (auth.uid() = user_id);
create policy "Người dùng thêm lịch sử của mình" on public.watch_history for insert with check (auth.uid() = user_id);
create policy "Người dùng cập nhật lịch sử của mình" on public.watch_history for update using (auth.uid() = user_id);
create policy "Người dùng xóa lịch sử của mình" on public.watch_history for delete using (auth.uid() = user_id);

-- Policies cho Watchlist
create policy "Người dùng chỉ xem watchlist của mình" on public.watchlist for select using (auth.uid() = user_id);
create policy "Người dùng thêm phim vào watchlist của mình" on public.watchlist for insert with check (auth.uid() = user_id);
create policy "Người dùng xóa phim khỏi watchlist của mình" on public.watchlist for delete using (auth.uid() = user_id);

-- Policies cho Comments
create policy "Mọi người đều có thể đọc bình luận" on public.comments for select using (true);
create policy "Người dùng đã đăng nhập có thể viết bình luận" on public.comments for insert with check (auth.uid() = user_id);
create policy "Người dùng có thể xóa bình luận của mình" on public.comments for delete using (auth.uid() = user_id);

-- Policies cho Comment Likes
create policy "Mọi người có thể xem likes" on public.comment_likes for select using (true);
create policy "Người dùng có thể like/unlike" on public.comment_likes for all using (auth.uid() = user_id);

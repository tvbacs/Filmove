import { NextRequest, NextResponse } from 'next/server';
import { MOVIES_DATABASE } from '@/data/movies';
import { FRANCHISE_GROUPS } from '@/data/franchises';
import { searchRealMovies, normalizeMovieTitle } from '@/services/movieApi';
import { Movie } from '@/types/movie';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  const query = q.trim().toLowerCase();

  if (!query) {
    return NextResponse.json({ success: true, total: 0, data: [] });
  }

  // 1. Mở rộng từ khóa tìm kiếm thông minh dựa trên Franchise & Alias
  const extraQueries = new Set<string>();
  extraQueries.add(query);

  // Titan / Attack on Titan
  if (
    query.includes('titan') ||
    query.includes('nguoi khong lo') ||
    query.includes('người khổng lồ') ||
    query.includes('eren') ||
    query.includes('shingeki') ||
    query.includes('aot')
  ) {
    extraQueries.add('attack on titan');
    extraQueries.add('dai chien titan');
    extraQueries.add('dai chien nguoi khong lo');
  }

  // Tokusatsu / Kamen Rider
  if (
    query.includes('kamen') ||
    query.includes('kamenraider') ||
    query.includes('kamenrider') ||
    query.includes('hiep si mat na') ||
    query.includes('hiệp sĩ mặt nạ') ||
    query.includes('tokusatsu')
  ) {
    extraQueries.add('kamen rider');
    extraQueries.add('hiệp sĩ mặt nạ');
    extraQueries.add('tokusatsu');
  }

  // Tìm trong FRANCHISE_GROUPS
  let matchedFranchiseGroup: typeof FRANCHISE_GROUPS[0] | undefined;
  for (const franchise of FRANCHISE_GROUPS) {
    const isMatched =
      franchise.keywords.some((kw) => query.includes(kw) || kw.includes(query)) ||
      franchise.name.toLowerCase().includes(query) ||
      franchise.parts.some((p) => p.slug.includes(query) || p.name.toLowerCase().includes(query));

    if (isMatched) {
      if (!matchedFranchiseGroup) matchedFranchiseGroup = franchise;
      franchise.keywords.slice(0, 3).forEach((kw) => extraQueries.add(kw));
    }
  }

  // 2. Lấy dữ liệu từ Local Database
  const searchTermsArray = Array.from(extraQueries);
  const localMatches = MOVIES_DATABASE.filter((m) => {
    const titleLower = m.title.toLowerCase();
    const origLower = m.originalTitle.toLowerCase();
    const genreLower = m.genres.map((g) => g.toLowerCase());
    return searchTermsArray.some((term) =>
      titleLower.includes(term) || origLower.includes(term) || genreLower.some((g) => g.includes(term))
    );
  });

  // 3. Gọi song song API Search cho các từ khóa mở rộng (tối đa 4 từ khóa)
  const topQueriesToFetch = searchTermsArray.slice(0, 4);
  const apiResultsSettled = await Promise.allSettled(
    topQueriesToFetch.map((term) => searchRealMovies(term))
  );

  let apiMatches: Movie[] = [];
  apiResultsSettled.forEach((res) => {
    if (res.status === 'fulfilled' && Array.isArray(res.value)) {
      res.value.forEach((apiMovie) => {
        if (!apiMatches.some((m) => m.slug === apiMovie.slug)) {
          apiMatches.push(apiMovie);
        }
      });
    }
  });

  // 4. Merge Local + API matches
  const combined: Movie[] = [...localMatches];
  apiMatches.forEach((apiMovie) => {
    if (!combined.some((m) => m.slug === apiMovie.slug)) {
      combined.push(apiMovie);
    }
  });

  // 5. Chuẩn hóa title cho tất cả kết quả
  combined.forEach((m) => {
    m.title = normalizeMovieTitle(m.slug, m.title);
  });

  // 6. Sắp xếp thông minh:
  // Nếu query khớp với một Franchise (như Đại Chiến Titan), ưu tiên các phần phim chính xác lên đầu theo thứ tự
  if (matchedFranchiseGroup && matchedFranchiseGroup.parts.length > 0) {
    const partOrderMap = new Map<string, number>();
    matchedFranchiseGroup.parts.forEach((part, index) => {
      partOrderMap.set(part.slug, index);
    });

    combined.sort((a, b) => {
      const orderA = partOrderMap.has(a.slug) ? partOrderMap.get(a.slug)! : 999;
      const orderB = partOrderMap.has(b.slug) ? partOrderMap.get(b.slug)! : 999;
      if (orderA !== orderB) {
        return orderA - orderB;
      }
      return 0;
    });
  }

  return NextResponse.json({
    success: true,
    total: combined.length,
    data: combined.slice(0, 24),
  });
}

import { NextRequest, NextResponse } from 'next/server';
import { MOVIES_DATABASE } from '@/data/movies';
import { searchRealMovies } from '@/services/movieApi';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  const query = q.trim().toLowerCase();

  if (!query) {
    return NextResponse.json({ success: true, total: 0, data: [] });
  }

  const isKamenQuery = query.includes('kamen') || query.includes('kamenraider') || query.includes('kamenrider') || query.includes('hiep si mat na') || query.includes('hiệp sĩ mặt nạ');
  const isLbxQuery = query.includes('lbx') || query.includes('danball') || query.includes('đấu sĩ lbx') || query.includes('dau si lbx') || query.includes('dau-si-lbx') || query.includes('chien binh lbx') || query.includes('chiến binh lbx');
  const searchTerms = isKamenQuery 
    ? [query, 'kamen rider', 'kamen', 'hiệp sĩ mặt nạ', 'tokusatsu'] 
    : isLbxQuery
    ? [query, 'lbx', 'danball', 'đấu sĩ lbx', 'dau si lbx']
    : [query];

  // 1. Local database matches
  const localMatches = MOVIES_DATABASE.filter((m) => {
    const titleLower = m.title.toLowerCase();
    const origLower = m.originalTitle.toLowerCase();
    const genreLower = m.genres.map((g) => g.toLowerCase());
    return searchTerms.some((term) => 
      titleLower.includes(term) || origLower.includes(term) || genreLower.some((g) => g.includes(term))
    );
  });

  // 2. Real API matches
  let apiMatches: any[] = [];
  try {
    apiMatches = await searchRealMovies(query);
    if (isKamenQuery && apiMatches.length < 5) {
      const extra = await searchRealMovies('kamen rider');
      extra.forEach((em) => {
        if (!apiMatches.some((m) => m.slug === em.slug)) {
          apiMatches.push(em);
        }
      });
    } else if (isLbxQuery && apiMatches.length < 5) {
      const extra = await searchRealMovies('lbx');
      extra.forEach((em) => {
        if (!apiMatches.some((m) => m.slug === em.slug)) {
          apiMatches.push(em);
        }
      });
    }
  } catch (e) {
    console.error('API search failed:', e);
  }

  // Merge unique by slug
  const combined = [...localMatches];
  apiMatches.forEach((apiMovie) => {
    if (!combined.some((m) => m.slug === apiMovie.slug)) {
      combined.push(apiMovie);
    }
  });

  return NextResponse.json({
    success: true,
    total: combined.length,
    data: combined.slice(0, 15),
  });
}

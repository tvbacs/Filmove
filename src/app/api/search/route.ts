import { NextRequest, NextResponse } from 'next/server';
import { MOVIES_DATABASE } from '@/data/movies';
import { searchRealMovies } from '@/services/movieApi';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  const query = q.trim().toLowerCase();

  if (!query) {
    return NextResponse.json({ success: true, total: 0, data: [] });
  }

  // 1. Local database matches
  const localMatches = MOVIES_DATABASE.filter((m) => {
    const titleMatch = m.title.toLowerCase().includes(query);
    const origMatch = m.originalTitle.toLowerCase().includes(query);
    const genreMatch = m.genres.some((g) => g.toLowerCase().includes(query));
    return titleMatch || origMatch || genreMatch;
  });

  // 2. Real API matches
  let apiMatches: any[] = [];
  try {
    apiMatches = await searchRealMovies(query);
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

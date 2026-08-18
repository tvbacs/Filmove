import { NextRequest, NextResponse } from 'next/server';
import { getMovieBySlug } from '@/data/movies';

export const runtime = 'edge';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const movie = getMovieBySlug(slug);

  if (!movie) {
    return NextResponse.json({ success: false, message: 'Movie not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: movie });
}

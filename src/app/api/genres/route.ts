import { NextResponse } from 'next/server';

export const runtime = 'edge';

const API_BASE_URL = 'https://phimapi.com';

export async function GET() {
  try {
    const res = await fetch(`${API_BASE_URL}/v1/api/the-loai`, {
      next: { revalidate: 86400 }, // Cache 24h
    });

    if (!res.ok) {
      throw new Error('Failed to fetch genres from phimapi');
    }

    const data = await res.json();
    const items = data?.data?.items || [];

    return NextResponse.json({
      success: true,
      genres: items.map((g: any) => ({
        id: g._id,
        name: g.name,
        slug: g.slug,
      })),
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message || 'Error fetching genres',
    });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getScheduleByDay, MOVIES_DATABASE } from '@/data/movies';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const dayStr = searchParams.get('day');
  const category = (searchParams.get('category') || 'all') as 'all' | 'hh3d' | 'anime';

  if (dayStr !== null && !isNaN(Number(dayStr))) {
    const day = Number(dayStr);
    const movies = getScheduleByDay(day, category);
    return NextResponse.json({ success: true, day, total: movies.length, data: movies });
  }

  // Group by all 7 days of the week (0: Sun, 1: Mon, ..., 6: Sat)
  const fullWeekSchedule: Record<number, typeof MOVIES_DATABASE> = {};
  for (let d = 0; d <= 6; d++) {
    fullWeekSchedule[d] = getScheduleByDay(d, category);
  }

  return NextResponse.json({ success: true, data: fullWeekSchedule });
}

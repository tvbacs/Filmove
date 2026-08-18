import { NextRequest, NextResponse } from 'next/server';
import { getFromCache, setInCache } from '@/lib/redis';

export const runtime = 'edge';

const REMINDERS_CACHE_KEY = 'filmove_reminders_db';
let memoryReminders: Record<string, number> = {
  'up-01': 1420,
  'up-02': 2850,
  'up-03': 1890,
  'up-04': 950,
  'up-05': 820,
  'up-06': 1140,
  'up-07': 760,
  'up-08': 1630,
};

async function getRemindersData(): Promise<Record<string, number>> {
  const cached = await getFromCache<Record<string, number>>(REMINDERS_CACHE_KEY);
  if (cached) return cached;
  return memoryReminders;
}

async function saveRemindersData(data: Record<string, number>): Promise<void> {
  memoryReminders = { ...data };
  await setInCache(REMINDERS_CACHE_KEY, data, 86400 * 30); // 30 ngày
}

// GET: Lấy toàn bộ số lượt nhắc tôi thật
export async function GET() {
  const data = await getRemindersData();
  return NextResponse.json({
    success: true,
    data,
  });
}

// POST: Tăng hoặc giảm số lượt nhắc khi người dùng bấm "Nhắc Tôi"
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { movieId, action } = body;

    if (!movieId) {
      return NextResponse.json({ success: false, error: 'Missing movieId' }, { status: 400 });
    }

    const data = await getRemindersData();
    const currentCount = data[movieId] || 0;

    if (action === 'remove') {
      data[movieId] = Math.max(0, currentCount - 1);
    } else {
      data[movieId] = currentCount + 1;
    }

    await saveRemindersData(data);

    return NextResponse.json({
      success: true,
      movieId,
      count: data[movieId],
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

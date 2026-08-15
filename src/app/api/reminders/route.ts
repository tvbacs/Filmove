import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'src', 'data', 'reminders_db.json');

function getRemindersData(): Record<string, number> {
  try {
    if (!fs.existsSync(DB_PATH)) {
      return {};
    }
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading reminders DB:', e);
    return {};
  }
}

function saveRemindersData(data: Record<string, number>): void {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error writing reminders DB:', e);
  }
}

// GET: Lấy toàn bộ số lượt nhắc tôi thật
export async function GET() {
  const data = getRemindersData();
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

    const data = getRemindersData();
    const currentCount = data[movieId] || 0;

    if (action === 'remove') {
      data[movieId] = Math.max(0, currentCount - 1);
    } else {
      data[movieId] = currentCount + 1;
    }

    saveRemindersData(data);

    return NextResponse.json({
      success: true,
      movieId,
      count: data[movieId],
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

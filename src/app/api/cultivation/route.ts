import { NextRequest, NextResponse } from 'next/server';
import { CULTIVATION_SYSTEMS, getCultivationSystem, getUserRankInfo } from '@/data/cultivation';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const systemId = searchParams.get('systemId');
  const expStr = searchParams.get('exp');

  if (systemId && expStr) {
    const exp = parseInt(expStr, 10) || 0;
    const rankInfo = getUserRankInfo(exp, systemId);
    return NextResponse.json({ success: true, data: rankInfo });
  }

  return NextResponse.json({
    success: true,
    total: CULTIVATION_SYSTEMS.length,
    data: CULTIVATION_SYSTEMS,
  });
}

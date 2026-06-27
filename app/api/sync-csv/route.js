import { NextResponse } from 'next/server';
import { syncAssetsFromCSV, syncDemandsFromCSV } from '@/lib/db';

export async function POST() {
  try {
    const assetsResult = await syncAssetsFromCSV();
    const demandsResult = await syncDemandsFromCSV();

    return NextResponse.json({
      success: true,
      assets: assetsResult,
      demands: demandsResult,
    });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
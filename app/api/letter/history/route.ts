import { NextResponse } from 'next/server';
import { getSupabase } from '@/server/supabase/memoriesService';
import { listLetterHistory } from '@/server/supabase/letterService';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ history: [] }, { headers: CORS_HEADERS });
  }

  try {
    const history = await listLetterHistory(supabase);
    return NextResponse.json({ history }, { headers: CORS_HEADERS });
  } catch (error) {
    console.error('Error listando el historial de la carta:', error);
    return NextResponse.json({ history: [], error: (error as Error).message }, { status: 500, headers: CORS_HEADERS });
  }
}

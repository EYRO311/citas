import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/server/supabase/memoriesService';
import { deleteAdventDay, isValidDay, listAdventDays, upsertAdventDay } from '@/server/supabase/adventService';
import type { AdventDayPayload } from '@/types/advent';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store',
};

const NOT_CONFIGURED = {
  connected: false,
  days: [],
  message: 'Supabase no configurado (faltan SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY).',
};

function adventPayload(body: Record<string, unknown> | null): AdventDayPayload {
  const imageUpload = body?.imageUpload as { base64?: string; mimeType?: string } | undefined;
  return {
    message: typeof body?.message === 'string' ? body.message : undefined,
    image: typeof body?.image === 'string' ? body.image : undefined,
    imageUpload: imageUpload?.base64 ? { base64: imageUpload.base64, mimeType: imageUpload.mimeType } : undefined,
    spotifyLink: typeof body?.spotifyLink === 'string' ? body.spotifyLink : undefined,
  };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json(NOT_CONFIGURED, { headers: CORS_HEADERS });
  }

  try {
    const days = await listAdventDays(supabase);
    return NextResponse.json({ connected: true, days }, { headers: CORS_HEADERS });
  } catch (error) {
    console.error('Error con Supabase Storage (advent):', error);
    return NextResponse.json({ connected: false, days: [], error: (error as Error).message }, { headers: CORS_HEADERS });
  }
}

export async function PATCH(req: NextRequest) {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase no configurado' }, { status: 503, headers: CORS_HEADERS });
  }

  try {
    const body = await req.json();
    const day = Number(body?.day);
    if (!isValidDay(day)) {
      return NextResponse.json({ error: 'Día inválido (debe ser 1-24)' }, { status: 400, headers: CORS_HEADERS });
    }

    const updated = await upsertAdventDay(supabase, day, adventPayload(body));
    return NextResponse.json({ success: true, day: updated }, { headers: CORS_HEADERS });
  } catch (error) {
    console.error('Error con Supabase Storage (advent):', error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500, headers: CORS_HEADERS });
  }
}

export async function DELETE(req: NextRequest) {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase no configurado' }, { status: 503, headers: CORS_HEADERS });
  }

  try {
    const day = Number(req.nextUrl.searchParams.get('day'));
    if (!isValidDay(day)) {
      return NextResponse.json({ error: 'Día inválido (debe ser 1-24)' }, { status: 400, headers: CORS_HEADERS });
    }

    const removed = await deleteAdventDay(supabase, day);
    if (!removed) {
      return NextResponse.json({ error: 'Día no encontrado' }, { status: 404, headers: CORS_HEADERS });
    }
    return NextResponse.json({ success: true }, { headers: CORS_HEADERS });
  } catch (error) {
    console.error('Error con Supabase Storage (advent):', error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500, headers: CORS_HEADERS });
  }
}

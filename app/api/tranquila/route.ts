import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/server/supabase/memoriesService';
import { addTranquilaItem, deleteTranquilaItem, listTranquilaItems, updateTranquilaItem } from '@/server/supabase/tranquilaService';
import type { TranquilaPayload } from '@/types/tranquila';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store',
};

const NOT_CONFIGURED = {
  connected: false,
  items: [],
  message: 'Supabase no configurado (faltan SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY).',
};

function tranquilaPayload(body: Record<string, unknown> | null): TranquilaPayload {
  const type = body?.type;
  return {
    type: type === 'audio' || type === 'photo' || type === 'phrase' ? type : undefined,
    text: typeof body?.text === 'string' ? body.text : undefined,
    link: typeof body?.link === 'string' ? body.link : undefined,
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
    const items = await listTranquilaItems(supabase);
    return NextResponse.json({ connected: true, items }, { headers: CORS_HEADERS });
  } catch (error) {
    console.error('Error con Supabase Storage (tranquila):', error);
    return NextResponse.json({ connected: false, items: [], error: (error as Error).message }, { headers: CORS_HEADERS });
  }
}

export async function POST(req: NextRequest) {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase no configurado' }, { status: 503, headers: CORS_HEADERS });
  }

  try {
    const body = await req.json();
    const item = await addTranquilaItem(supabase, tranquilaPayload(body));
    return NextResponse.json({ success: true, item }, { headers: CORS_HEADERS });
  } catch (error) {
    console.error('Error con Supabase Storage (tranquila):', error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500, headers: CORS_HEADERS });
  }
}

export async function PATCH(req: NextRequest) {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase no configurado' }, { status: 503, headers: CORS_HEADERS });
  }

  try {
    const body = await req.json();
    const id = Number(body?.id);
    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400, headers: CORS_HEADERS });
    }

    const updated = await updateTranquilaItem(supabase, id, tranquilaPayload(body));
    if (!updated) {
      return NextResponse.json({ error: 'Elemento no encontrado' }, { status: 404, headers: CORS_HEADERS });
    }
    return NextResponse.json({ success: true, item: updated }, { headers: CORS_HEADERS });
  } catch (error) {
    console.error('Error con Supabase Storage (tranquila):', error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500, headers: CORS_HEADERS });
  }
}

export async function DELETE(req: NextRequest) {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase no configurado' }, { status: 503, headers: CORS_HEADERS });
  }

  try {
    const id = Number(req.nextUrl.searchParams.get('id'));
    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400, headers: CORS_HEADERS });
    }

    const removed = await deleteTranquilaItem(supabase, id);
    if (!removed) {
      return NextResponse.json({ error: 'Elemento no encontrado' }, { status: 404, headers: CORS_HEADERS });
    }
    return NextResponse.json({ success: true }, { headers: CORS_HEADERS });
  } catch (error) {
    console.error('Error con Supabase Storage (tranquila):', error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500, headers: CORS_HEADERS });
  }
}

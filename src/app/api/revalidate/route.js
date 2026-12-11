import { revalidatePath } from 'next/cache';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_KEY, SUPABASE_URL } from '@/lib/supabase';

// The dashboard calls this after every save so the public page shows the change on the next visit.
export async function POST(request) {
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return new Response('unauthorized', { status: 401 });

  const asUser = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: isAdmin, error } = await asUser.rpc('is_admin');
  if (error || !isAdmin) return new Response('forbidden', { status: 403 });

  revalidatePath('/');
  return Response.json({ ok: true });
}

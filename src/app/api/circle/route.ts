import { supabase } from '@/lib/supabase';

export async function GET() {
    const { data, error } = await supabase
        .from('shared_stories')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

    if (error) return new Response('Error', { status: 500 });
    return Response.json(data);
}
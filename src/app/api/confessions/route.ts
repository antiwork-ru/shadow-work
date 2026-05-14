import { NextRequest } from 'next/server';
import { supabase } from '@/lib/supabase';
import { z } from 'zod';

const schema = z.object({
    mode: z.enum(['private', 'shared']),
    encryptedData: z.string().optional(),
    nonce: z.string().optional(),
    content: z.string().optional(),
    traumaType: z.string().optional(),
    authorName: z.string().optional(),
});

export async function POST(req: NextRequest) {
    const sid = req.cookies.get('sid')?.value;
    if (!sid) return new Response('Unauthorized', { status: 401 });

    const body = schema.parse(await req.json());

    if (body.mode === 'private') {
        if (!body.encryptedData || !body.nonce) {
            return new Response('Missing fields', { status: 400 });
        }
        const { error } = await supabase.from('private_confessions').insert({
            encrypted_data: body.encryptedData,
            nonce: body.nonce,
            trauma_type: body.traumaType,
            session_id: sid,
            author_name: body.authorName || null,
        });
        if (error) throw error;
    } else {
        if (!body.content) return new Response('Missing content', { status: 400 });
        const { error } = await supabase.from('shared_stories').insert({
            content: body.content,
            trauma_type: body.traumaType,
            author_name: body.authorName || null,
        });
        if (error) throw error;
    }

    return Response.json({ success: true });
}
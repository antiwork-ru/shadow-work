import { NextRequest } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
    try {
        const { storyId } = await req.json();

        if (!storyId) {
            return new Response('Missing storyId', { status: 400 });
        }

        // Проверяем, существует ли история
        const { data: story, error: fetchError } = await supabase
            .from('shared_stories')
            .select('id')
            .eq('id', storyId)
            .single();

        if (fetchError || !story) {
            return new Response('Story not found', { status: 404 });
        }

        // Вызываем хранимую функцию для атомарного инкремента
        const { data: newHugs, error: rpcError } = await supabase
            .rpc('increment_hugs', { story_id: storyId });

        if (rpcError) {
            throw rpcError;
        }

        return Response.json({ success: true, hugs: newHugs });
    } catch (error) {
        console.error('Error in hug API:', error);
        return new Response('Internal Server Error', { status: 500 });
    }
}
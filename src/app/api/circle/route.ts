// src/app/api/circle/route.ts
import { supabase } from '@/lib/supabase';

const TRAUMA_LABELS: Record<string, string> = {
    injustice: 'Несправедливость',
    devaluation: 'Обесценивание',
    gaslighting: 'Газлайтинг',
    overwork: 'Переработка',
    harassment: 'Унижение',
    'financial-unfairness': 'Финансовая несправедливость',
    other: 'Другое',
    unknown: 'Другое',
    'not_determined': 'Травма не определена',
};

export async function GET() {
    const { data, error } = await supabase
        .from('shared_stories')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

    if (error) return new Response('Error', { status: 500 });

    const stories = data.map((story) => ({
        id: story.id,
        content: story.content,
        traumaType: TRAUMA_LABELS[story.trauma_type] || 'Другое',
        authorName: story.author_name || null,
        hugs: story.hugs,
        createdAt: story.created_at,
    }));

    return Response.json(stories);
}
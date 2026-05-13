// src/app/api/session/route.ts
import { cookies } from 'next/headers';
import { v4 as uuidv4 } from 'uuid';

export async function POST() {
    const sessionId = uuidv4();

    // ДОБАВЬТЕ AWAIT ЗДЕСЬ
    const cookieStore = await cookies();

    cookieStore.set('sid', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 60 * 24, // 24 часа
        path: '/',
    });

    return Response.json({ ok: true });
}

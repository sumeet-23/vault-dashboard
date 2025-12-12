import { NextResponse } from 'next/server';
import { bulkUpdate } from '@/lib/config-service';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { refId, targetId, path, preview } = body;

        if (!refId || !targetId || !path) {
            return NextResponse.json({ error: 'Missing path, refId or targetId' }, { status: 400 });
        }

        const result = bulkUpdate(path, refId, targetId, preview);
        return NextResponse.json(result);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to perform update' }, { status: 500 });
    }
}

import { NextResponse } from 'next/server';
import { listFiles } from '@/lib/config-service';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const path = searchParams.get('path') || '';

    try {
        const files = listFiles(path);
        return NextResponse.json(files);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to list files' }, { status: 500 });
    }
}

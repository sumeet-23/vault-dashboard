import { NextResponse } from 'next/server';
import { getConfigs, updateConfig } from '@/lib/config-service';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const path = searchParams.get('path');

    if (!path) {
        return NextResponse.json({ error: 'Path is required' }, { status: 400 });
    }

    try {
        const configs = getConfigs(path);
        return NextResponse.json(configs);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch configs' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { path, key, value, description } = body;

        if (!path || !key || value === undefined) {
            return NextResponse.json({ error: 'Missing path, key or value' }, { status: 400 });
        }

        updateConfig(path, key, value, description);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to update config' }, { status: 500 });
    }
}

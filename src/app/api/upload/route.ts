import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { parseCsv } from '@/lib/parser';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
    
    const arrayBuffer = await file.arrayBuffer();
    const text = Buffer.from(arrayBuffer).toString('latin1');
    const records = await parseCsv(text);

    // Filter out potential identical entries if needed, or simply let the user upload delta.
    // For now, insert everything parsed.
    await prisma.entry.createMany({
      data: records,
    });

    return NextResponse.json({ success: true, count: records.length });
  } catch (error: any) {
    console.error('Error uploading file:', error);
    return NextResponse.json({ error: error.message || 'Error parsing file' }, { status: 500 });
  }
}

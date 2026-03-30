import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const yearStr = searchParams.get('year') || new Date().getFullYear().toString();

  try {
    const year = parseInt(yearStr);
    const whereClause = {
      date: {
        gte: new Date(Date.UTC(year, 0, 1)),
        lt: new Date(Date.UTC(year + 1, 0, 1))
      }
    };
    const entries = await prisma.entry.findMany({
      where: whereClause,
      orderBy: { date: 'asc' }
    });
    return NextResponse.json(entries);
  } catch (error) {
    return NextResponse.json({ error: "Failed to load data" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    // Expected to receive { date: ISOString, category, subcategory, amount, type: 'BUDGET' }
    if (!data.date || !data.category || typeof data.amount === 'undefined') {
        return NextResponse.json({ error: 'Faltan campos obligatorios' }, { status: 400 });
    }

    const { id, ...createData } = data; // avoid passing id explicitly if new
    
    const entry = await prisma.entry.create({
      data: {
        date: new Date(createData.date),
        type: createData.type || 'BUDGET',
        category: createData.category,
        subcategory: createData.subcategory,
        amount: Number(createData.amount)
      }
    });

    return NextResponse.json({ success: true, entry });
  } catch (err: any) {
     return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

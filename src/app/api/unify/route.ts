import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { source, target } = await request.json();

    if (!source || !target) {
      return NextResponse.json({ error: 'Faltan parámetros: source y target son requeridos.' }, { status: 400 });
    }

    const result = await prisma.entry.updateMany({
      where: { subcategory: source },
      data: { subcategory: target.trim().toUpperCase() }
    });

    return NextResponse.json({ success: true, count: result.count });
  } catch (error: any) {
    console.error('Error unificando registros:', error);
    return NextResponse.json({ error: 'Error interno del servidor realizando el merge.' }, { status: 500 });
  }
}

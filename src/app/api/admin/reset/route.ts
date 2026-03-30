import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST() {
  try {
    // Borrado de todos los registros de la tabla Entry
    const result = await prisma.entry.deleteMany({});
    
    return NextResponse.json({ 
      success: true, 
      count: result.count 
    });
  } catch (error: any) {
    console.error('Error al resetear la base de datos:', error);
    return NextResponse.json({ 
      error: 'Error interno al intentar vaciar la base de datos.' 
    }, { status: 500 });
  }
}

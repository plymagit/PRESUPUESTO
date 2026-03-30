import Papa from 'papaparse';
import { parse } from 'date-fns';

export interface CsvRow {
  fecha: string;
  asiento: string;
  ordenasi: string;
  cuenta: string;
  nombre: string;
  concepto: string;
  documen: string;
  debe: string;
}

export function cleanAmount(amountStr: string): number {
  if (!amountStr) return 0;
  // Elimina todo lo que no sea dígito, coma o menos (y el punto si viniera ya con punto)
  let cleaned = amountStr.replace(/[^0-9,\.-]/g, '');
  // Reemplaza la coma (decimal español) por punto
  cleaned = cleaned.replace(',', '.');
  return parseFloat(cleaned) || 0;
}

export function guessCategory(nombre: string, cuenta: string): string {
  const n = nombre.toUpperCase();
  if (n.includes('LICENCIA') || n.includes('SUSCRIPCION')) {
    return 'Licencias';
  }
  if (n.includes('MANTENIMIENTO') || n.includes('REPARACION')) {
    return 'Mantenimiento';
  }
  return 'Otros';
}

export function parseCsv(fileContent: string) {
  return new Promise<any[]>((resolve, reject) => {
    Papa.parse<CsvRow>(fileContent, {
      header: true,
      skipEmptyLines: true,
      delimiter: ';', // delimitador observado en el csv provisto
      transformHeader: (header) => header.trim().toLowerCase(),
      complete: (results) => {
        const entries: any[] = [];
        results.data.forEach(row => {
          let dateObj = new Date();
          if (row.fecha) {
            const parts = row.fecha.trim().split('/');
            if (parts.length === 3) {
               dateObj = new Date(Date.UTC(+parts[2], +parts[1] - 1, +parts[0]));
            }
          }
          
          const totalAmount = cleanAmount(row.debe);
          if (totalAmount === 0) return;

          const rawConcepto = row.concepto ? row.concepto.trim() : 'Sin Concepto';
          let subCategories = [rawConcepto];
          
          if (rawConcepto.includes(',')) {
              subCategories = rawConcepto.split(',').map(s => s.trim()).filter(Boolean);
          }
          
          const splitAmount = totalAmount / subCategories.length;
          
          subCategories.forEach(sub => {
              entries.push({
                date: dateObj,
                type: 'REAL',
                category: guessCategory(row.nombre || '', row.cuenta || ''),
                subcategory: sub,
                amount: splitAmount,
                asiento: row.asiento?.trim(),
                cuenta: row.cuenta?.trim(),
                concepto: rawConcepto,
                documento: row.documen?.trim(),
              });
          });
        });
        
        // Excluimos entries sin monto u sin categoría válida en caso de líneas vacías erróneas
        resolve(entries.filter(e => e.amount !== 0));
      },
      error: (error: any) => reject(error)
    });
  });
}

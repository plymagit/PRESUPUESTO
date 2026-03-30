"use client";

import React, { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Upload, Plus, RefreshCw, AlertCircle, Merge, Trash2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type Entry = {
  id: string;
  date: string;
  type: 'REAL' | 'BUDGET';
  category: string;
  subcategory: string;
  amount: number;
};

const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

export default function Dashboard() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(new Date().getFullYear().toString());
  
  // Upload State
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');

  // Budget entry state
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [bDate, setBDate] = useState('');
  const [bCategory, setBCategory] = useState('Licencias');
  const [bSubcategory, setBSubcategory] = useState('');
  const [bAmount, setBAmount] = useState('');

  // Pie Chart Filter State
  const [pieFilter, setPieFilter] = useState('Todas');

  // Unify state
  const [unifyOpen, setUnifyOpen] = useState(false);
  const [uSource, setUSource] = useState('');
  const [uTarget, setUTarget] = useState('');
  const [uLoading, setULoading] = useState(false);
  const [uError, setUError] = useState('');
  const [uSuccess, setUSuccess] = useState('');

  // Reset state
  const [resetOpen, setResetOpen] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/budget?year=${year}`);
      const data = await res.json();
      setEntries(data || []);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [year]);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setUploadError('');
    setUploadSuccess('');
    const form = new FormData();
    form.append('file', file);
    
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: form });
      if (!res.ok) throw new Error('Error en upload');
      const data = await res.json();
      setFile(null);
      setUploadSuccess(`¡Éxito! Archivo cargado correctamente (${data.count} filas procesadas).`);
      fetchData(); // reload
    } catch (e: any) {
      setUploadError(e.message);
    }
    setUploading(false);
  };

  const handleBudgetSubmit = async () => {
    try {
      const res = await fetch('/api/budget', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: bDate,
          type: 'BUDGET',
          category: bCategory,
          subcategory: bSubcategory,
          amount: bAmount
        })
      });
      if (res.ok) {
        setBudgetOpen(false);
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUnify = async () => {
    if (!uSource || !uTarget) {
       setUError('Selecciona origen y escribe un destino.');
       return;
    }
    setULoading(true);
    setUError('');
    setUSuccess('');
    try {
      const res = await fetch('/api/unify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: uSource, target: uTarget })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error unificando');
      
      setUSuccess(`¡Éxito! Se actualizaron ${data.count} registros permanentemente.`);
      setTimeout(() => {
         setUnifyOpen(false);
         setUSource('');
         setUTarget('');
         setUSuccess('');
      }, 2500);
      fetchData();
    } catch (e: any) {
      setUError(e.message);
    }
    setULoading(false);
  };

  const handleReset = async () => {
    setResetLoading(true);
    try {
      const res = await fetch('/api/admin/reset', { method: 'POST' });
      if (res.ok) {
        setResetOpen(false);
        fetchData();
      } else {
        const data = await res.json();
        alert(data.error || 'Error al resetear');
      }
    } catch (e) {
      console.error(e);
    }
    setResetLoading(false);
  };

  // Aggregation Logic
  const stats = useMemo(() => {
    // Totales Anuales
    const totalReal = entries.filter(e => e.type === 'REAL').reduce((acc, e) => acc + e.amount, 0);
    const totalBudget = entries.filter(e => e.type === 'BUDGET').reduce((acc, e) => acc + e.amount, 0);
    const varAmount = totalReal - totalBudget;
    const pct = totalBudget ? ((totalReal / totalBudget) * 100).toFixed(1) : 0;

    // Monthly data for Bar Chart
    const monthlyData = MONTHS.map((m, idx) => {
      let monthEntries = entries.filter(e => new Date(e.date).getMonth() === idx);
      if (pieFilter !== 'Todas') {
         monthEntries = monthEntries.filter(e => e.subcategory === pieFilter);
      }
      const mReal = monthEntries.filter(e => e.type === 'REAL').reduce((acc, e) => acc + e.amount, 0);
      const mBudget = monthEntries.filter(e => e.type === 'BUDGET').reduce((acc, e) => acc + e.amount, 0);
      return { name: m, Real: mReal, Presupuesto: mBudget };
    });

    // Pie chart (Real by category/subcategory or monthly breakdown if filtered)
    const uniqueSubcats = Array.from(new Set(entries.filter(e => e.type === 'REAL').map(e => e.subcategory))).sort();
    
    const subcatTotals: Record<string, number> = {};
    if (pieFilter === 'Todas') {
       entries.filter(e => e.type === 'REAL').forEach(e => {
           subcatTotals[e.subcategory] = (subcatTotals[e.subcategory] || 0) + e.amount;
       });
    } else {
       entries.filter(e => e.type === 'REAL' && e.subcategory === pieFilter).forEach(e => {
           const mName = MONTHS[new Date(e.date).getMonth()];
           subcatTotals[mName] = (subcatTotals[mName] || 0) + e.amount;
       });
    }
    const pieData = Object.entries(subcatTotals)
       .map(([name, value]) => ({ name, value: Number(value.toFixed(2)) }))
       .sort((a,b)=>b.value - a.value)
       .slice(0, pieFilter === 'Todas' ? 8 : 12);

    // P&L View Table Generation
    // Group by Category -> Subcategory -> Type (Budget/Real) -> Month Array[12]
    const pnl: Record<string, any> = {};
    
    entries.forEach(e => {
      if (!pnl[e.category]) pnl[e.category] = { name: e.category, isMain: true, totalBudgetRow: Array(12).fill(0), totalRealRow: Array(12).fill(0), subcategories: {} };
      
      const sub = pnl[e.category].subcategories;
      if (!sub[e.subcategory]) {
         sub[e.subcategory] = { name: e.subcategory, budget: Array(12).fill(0), real: Array(12).fill(0) };
      }
      const m = new Date(e.date).getMonth();
      if (e.type === 'BUDGET') {
         sub[e.subcategory].budget[m] += e.amount;
         pnl[e.category].totalBudgetRow[m] += e.amount;
      } else {
         sub[e.subcategory].real[m] += e.amount;
         pnl[e.category].totalRealRow[m] += e.amount;
      }
    });

    const formatCurr = (n: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

    return { totalReal, totalBudget, varAmount, pct, monthlyData, pieData, pnl, formatCurr, uniqueSubcats };
  }, [entries, pieFilter]);

  return (
    <div className="dark min-h-screen bg-neutral-950 text-neutral-50 p-6 font-sans">
      <div className="max-w-[1600px] mx-auto space-y-8">
        
        {/* Header Actions */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-neutral-800 pb-5">
           <div>
             <h1 className="text-3xl font-semibold tracking-tight">IT Budget Dashboard</h1>
             <p className="text-neutral-400 mt-1">Gestión y Desviación de Gasto IT</p>
           </div>
           
           <div className="flex items-center gap-3 mt-4 md:mt-0">
              <Select value={year} onValueChange={(val) => setYear(val || year)}>
                <SelectTrigger className="w-[120px] bg-neutral-900 border-neutral-800">
                  <SelectValue placeholder="Año" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2024">2024</SelectItem>
                  <SelectItem value="2025">2025</SelectItem>
                  <SelectItem value="2026">2026</SelectItem>
                </SelectContent>
              </Select>

              {/* Upload Dialog */}
              <Dialog>
                <DialogTrigger className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-neutral-800 hover:bg-neutral-700 text-white shadow-sm h-9 px-4 py-2">
                   <Upload className="mr-2 h-4 w-4" /> Importar CSV
                </DialogTrigger>
                <DialogContent className="sm:max-w-md bg-neutral-900 border-neutral-800 text-white">
                  <DialogHeader>
                    <DialogTitle>Subir Consumo Real (Ledger)</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    {uploadError && <Alert variant="destructive"><AlertCircle className="h-4 w-4"/><AlertTitle>Error</AlertTitle><AlertDescription>{uploadError}</AlertDescription></Alert>}
                    {uploadSuccess && <Alert className="bg-emerald-500/15 text-emerald-500 border-emerald-500/50"><AlertTitle className="text-emerald-500 font-semibold mb-1">Completado</AlertTitle><AlertDescription className="text-emerald-400">{uploadSuccess}</AlertDescription></Alert>}
                    <div className="grid w-full max-w-sm items-center gap-1.5">
                      <Label htmlFor="csv">Archivo CSV</Label>
                      <Input id="csv" type="file" accept=".csv" onChange={(e) => {
                          setFile(e.target.files?.[0] || null);
                          setUploadError('');
                          setUploadSuccess('');
                      }} className="bg-neutral-950 border-neutral-800" />
                    </div>
                  </div>
                  <Button onClick={handleUpload} disabled={uploading || !file} className="w-full bg-blue-600 hover:bg-blue-700">
                    {uploading ? <RefreshCw className="mr-2 h-4 w-4 animate-spin"/> : 'Subir y Procesar'}
                  </Button>
                </DialogContent>
              </Dialog>

              {/* Unify Dialog */}
              <Dialog open={unifyOpen} onOpenChange={setUnifyOpen}>
                <DialogTrigger className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-neutral-700 hover:bg-neutral-800 text-white shadow-sm h-9 px-4 py-2">
                   <Merge className="mr-2 h-4 w-4 text-purple-400" /> Unificador
                </DialogTrigger>
                <DialogContent className="sm:max-w-md bg-neutral-900 border-neutral-800 text-white">
                  <DialogHeader>
                    <DialogTitle>Unificador de Subcategorías</DialogTitle>
                    <DialogDescription className="text-neutral-400">
                      Mueve todos los registros de un concepto a otro nombre definitivo. Esta acción es inreversible.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    {uError && <Alert variant="destructive"><AlertCircle className="h-4 w-4"/><AlertTitle>Error</AlertTitle><AlertDescription>{uError}</AlertDescription></Alert>}
                    {uSuccess && <Alert className="bg-emerald-500/15 text-emerald-500 border-emerald-500/50"><AlertTitle className="text-emerald-500 font-semibold mb-1">Completado</AlertTitle><AlertDescription className="text-emerald-400">{uSuccess}</AlertDescription></Alert>}
                    <div className="grid gap-2">
                       <Label>Subcategoría de Origen</Label>
                       <Select value={uSource} onValueChange={(val) => setUSource(val || uSource)}>
                          <SelectTrigger className="bg-neutral-950 border-neutral-800">
                             <SelectValue placeholder="Seleccione nombre erróneo" />
                          </SelectTrigger>
                          <SelectContent className="max-w-[400px] max-h-[300px]">
                             {stats.uniqueSubcats.map((cat: string) => (
                                <SelectItem key={cat} value={cat} className="truncate">{cat}</SelectItem>
                             ))}
                          </SelectContent>
                       </Select>
                    </div>
                    <div className="grid gap-2 mt-2">
                       <Label>Nuevo Nombre Destino (o existente)</Label>
                       <Input value={uTarget} onChange={e => setUTarget(e.target.value)} placeholder="Ej. Adobe Acrobat" className="bg-neutral-950 border-neutral-800" />
                    </div>
                  </div>
                  <Button onClick={handleUnify} disabled={uLoading} className="w-full bg-purple-600 hover:bg-purple-700 text-white border-0">
                    {uLoading ? <RefreshCw className="mr-2 h-4 w-4 animate-spin"/> : 'Fusionar Registros'}
                  </Button>
                </DialogContent>
              </Dialog>

              {/* Reset Dialog */}
              <Dialog open={resetOpen} onOpenChange={setResetOpen}>
                <DialogTrigger className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-red-900/30 bg-red-950/10 hover:bg-red-900/20 text-red-400 shadow-sm h-9 px-4 py-2">
                   <Trash2 className="mr-2 h-4 w-4" /> Reset Sistema
                </DialogTrigger>
                <DialogContent className="sm:max-w-md bg-neutral-900 border-red-900/30 text-white">
                  <DialogHeader>
                    <DialogTitle className="text-red-500 flex items-center gap-2">
                       <AlertCircle className="h-5 w-5" /> Acción Crítica: Reset Total
                    </DialogTitle>
                    <div className="text-sm text-neutral-400 pt-2">
                       ¿Estás completamente seguro? Esta acción borrará **permanentemente** todos los datos de la base de datos:
                       <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
                          <li>Todo el historial de Gasto Real importado (CSV).</li>
                          <li>Todas las líneas de Presupuesto introducidas manualmente.</li>
                       </ul>
                       <p className="mt-3 font-semibold text-red-400/80">Esta acción no se puede deshacer.</p>
                    </div>
                  </DialogHeader>
                  <div className="flex gap-3 mt-4">
                     <Button variant="outline" onClick={() => setResetOpen(false)} className="flex-1 bg-transparent border-neutral-800 text-white hover:bg-neutral-800">
                        Cancelar
                     </Button>
                     <Button onClick={handleReset} disabled={resetLoading} className="flex-1 bg-red-600 hover:bg-red-700 text-white border-0">
                        {resetLoading ? <RefreshCw className="mr-2 h-4 w-4 animate-spin"/> : 'Sí, Borrar Todo'}
                     </Button>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Add Budget Dialog */}
              <Dialog open={budgetOpen} onOpenChange={setBudgetOpen}>
                <DialogTrigger className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-blue-600 hover:bg-blue-700 text-white shadow h-9 px-4 py-2">
                   <Plus className="mr-2 h-4 w-4" /> Nuevo Presupuesto
                </DialogTrigger>
                <DialogContent className="sm:max-w-md bg-neutral-900 border-neutral-800 text-white">
                  <DialogHeader>
                    <DialogTitle>Añadir Línea de Presupuesto</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label>Mes del Presupuesto (Fecha Ej. 2025-01-01)</Label>
                      <Input type="date" value={bDate} onChange={e=>setBDate(e.target.value)} className="bg-neutral-950 border-neutral-800" />
                    </div>
                    <div className="grid gap-2">
                       <Label>Categoría</Label>
                       <Select value={bCategory} onValueChange={val => setBCategory(val || bCategory)}>
                          <SelectTrigger className="bg-neutral-950 border-neutral-800"><SelectValue/></SelectTrigger>
                          <SelectContent>
                             <SelectItem value="Licencias">Licencias</SelectItem>
                             <SelectItem value="Mantenimiento">Mantenimiento</SelectItem>
                             <SelectItem value="Otros">Otros</SelectItem>
                          </SelectContent>
                       </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label>Concepto / Subcategoría</Label>
                      <Input value={bSubcategory} onChange={e=>setBSubcategory(e.target.value)} placeholder="Ej. Adobe Acrobat" className="bg-neutral-950 border-neutral-800" />
                    </div>
                    <div className="grid gap-2">
                      <Label>Monto</Label>
                      <Input type="number" step="0.01" value={bAmount} onChange={e=>setBAmount(e.target.value)} placeholder="0.00" className="bg-neutral-950 border-neutral-800" />
                    </div>
                  </div>
                  <Button onClick={handleBudgetSubmit} className="w-full bg-blue-600 hover:bg-blue-700">Guardar Presupuesto</Button>
                </DialogContent>
              </Dialog>
           </div>
        </div>

        {/* Global KPIs */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="bg-neutral-900 border-neutral-800/60 shadow-lg">
            <CardHeader className="pb-2">
              <CardDescription className="text-neutral-400">Gasto Real Acumulado</CardDescription>
              <CardTitle className="text-3xl text-white">{stats.formatCurr(stats.totalReal)}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-neutral-900 border-neutral-800/60 shadow-lg">
            <CardHeader className="pb-2">
              <CardDescription className="text-neutral-400">Target Presupuesto Anual</CardDescription>
              <CardTitle className="text-3xl text-white">{stats.formatCurr(stats.totalBudget)}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-neutral-900 border-neutral-800/60 shadow-lg relative overflow-hidden group">
            <CardHeader className="pb-2">
              <CardDescription className="text-neutral-400">Variación Absoluta</CardDescription>
              <CardTitle className={`text-3xl ${stats.varAmount > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                {stats.varAmount > 0 ? '+' : ''}{stats.formatCurr(stats.varAmount)}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-neutral-900 border-neutral-800/60 shadow-lg relative overflow-hidden group">
            <CardHeader className="pb-2">
              <CardDescription className="text-neutral-400">% Ejecutado sobre Presupuesto</CardDescription>
              <CardTitle className={`text-3xl ${Number(stats.pct) > 100 ? 'text-red-400' : 'text-emerald-400'}`}>
                {stats.pct}%
              </CardTitle>
                 {/* Decorative background bar */}
                 <div className="absolute bottom-0 left-0 h-1 bg-neutral-800 w-full">
                    <div className={`h-full ${Number(stats.pct)>100 ? 'bg-red-500' : 'bg-emerald-500'}`} style={{width: `${Math.min(Number(stats.pct), 100)}%`}}></div>
                 </div>
            </CardHeader>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="md:col-span-2 bg-neutral-900 border-neutral-800/60">
            <CardHeader>
              <CardTitle className="font-medium text-lg">
                Ejecución Mensual {pieFilter !== 'Todas' && <span className="text-neutral-400 font-normal text-sm ml-2">({pieFilter})</span>}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                    <XAxis dataKey="name" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888" fontSize={12} tickFormatter={(value) => `${value/1000}k`} tickLine={false} axisLine={false} />
                    <RechartsTooltip formatter={(value: any) => stats.formatCurr(Number(value) || 0)} cursor={{fill: '#262626'}} contentStyle={{backgroundColor: '#171717', border: '1px solid #333', borderRadius: '8px'}} />
                    <Legend iconType="circle" />
                    <Bar dataKey="Presupuesto" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={20} />
                    <Bar dataKey="Real" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-neutral-900 border-neutral-800/60 flex flex-col">
             <CardHeader className="flex flex-row items-center justify-between pb-0 space-y-0">
               <CardTitle className="font-medium text-lg">Distribución (Real)</CardTitle>
               <Select value={pieFilter} onValueChange={(val) => setPieFilter(val || pieFilter)}>
                  <SelectTrigger className="w-[150px] h-8 text-[11px] bg-neutral-950 border-neutral-800 [&>span]:truncate">
                     <SelectValue placeholder="Filtro" />
                  </SelectTrigger>
                  <SelectContent className="max-w-[300px] max-h-[300px]">
                     <SelectItem value="Todas" className="text-[11px]">Top Global</SelectItem>
                     {stats.uniqueSubcats.map((cat: string) => (
                         <SelectItem key={cat} value={cat} className="text-[11px] pr-2 break-all whitespace-normal leading-tight">{cat}</SelectItem>
                     ))}
                  </SelectContent>
               </Select>
             </CardHeader>
             <CardContent className="flex-1 mt-2">
                <div className="h-[280px] w-full mt-2">
                   <ResponsiveContainer width="100%" height="100%">
                     <PieChart>
                       <Pie data={stats.pieData} innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value" stroke="none">
                         {stats.pieData.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                         ))}
                       </Pie>
                       <RechartsTooltip formatter={(value: any) => stats.formatCurr(Number(value) || 0)} contentStyle={{backgroundColor: '#171717', border: '1px solid #333', borderRadius: '8px'}} itemStyle={{color:'white'}} />
                       <Legend layout="horizontal" verticalAlign="bottom" align="center" fontSize={12} wrapperStyle={{fontSize: '11px', color: '#ccc'}}/>
                     </PieChart>
                   </ResponsiveContainer>
                </div>
             </CardContent>
          </Card>
        </div>

        {/* P&L Table View */}
        <Card className="bg-neutral-900 border-neutral-800/60 overflow-hidden">
           <CardHeader>
             <CardTitle className="font-medium text-lg">Vista Detallada (P&L)</CardTitle>
             <CardDescription>Seguimiento línea a línea mensual. Las variaciones negativas se resaltan en rojo.</CardDescription>
           </CardHeader>
           <CardContent className="p-0">
             <div className="overflow-x-auto">
               <Table className="w-full text-sm">
                 <TableHeader className="bg-neutral-950/50 sticky top-0 z-10 border-b border-neutral-800">
                   <TableRow className="hover:bg-transparent">
                     <TableHead className="sticky left-0 bg-neutral-950 z-20 min-w-[250px] font-semibold text-neutral-300">Categoría / Concepto</TableHead>
                     <TableHead className="text-right w-24">Tipo</TableHead>
                     <TableHead className="text-right font-medium text-blue-400">Total YTD</TableHead>
                     {MONTHS.map(m => <TableHead key={m} className="text-right w-24 min-w-[90px]">{m}</TableHead>)}
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {Object.values(stats.pnl).map((cat: any) => (
                      <React.Fragment key={cat.name}>
                        {/* Category Summary Header */}
                        <TableRow key={cat.name} className="bg-neutral-800/40 hover:bg-neutral-800/60 font-semibold border-t border-neutral-800">
                           <TableCell className="sticky left-0 bg-neutral-800 z-10">{cat.name}</TableCell>
                           <TableCell className="text-right text-neutral-400">-</TableCell>
                           <TableCell className="text-right">-</TableCell>
                           {MONTHS.map((_, i) => <TableCell key={i}></TableCell>)}
                        </TableRow>
                        
                        {/* Subcategories Details */}
                        {Object.values(cat.subcategories).map((sub: any) => {
                           // Calculate totals for Subcategory
                           const subTotalB = sub.budget.reduce((a:any,b:any)=>a+b,0);
                           const subTotalR = sub.real.reduce((a:any,b:any)=>a+b,0);
                           
                           // Determine if variation is negative across the full year
                           const isOverBudget = subTotalB > 0 && subTotalR > subTotalB;

                           return (
                              <TableRow key={`${cat.name}-${sub.name}`} className={`group hover:bg-neutral-800/30 transition-colors ${isOverBudget ? 'bg-red-500/5' : ''}`}>
                                 <TableCell className={`sticky left-0 bg-neutral-900 group-hover:bg-neutral-800 z-10 pl-6 border-r border-neutral-800/50 ${isOverBudget ? '!bg-[#2A1618] border-r-red-900' : ''}`}>
                                    {sub.name}
                                 </TableCell>
                                 <TableCell className="p-0 border-r border-neutral-800/50">
                                    <div className="grid grid-rows-2 h-full">
                                       <div className="px-4 py-2 text-right text-xs bg-transparent text-neutral-500 border-b border-neutral-800/20">Bud</div>
                                       <div className={`px-4 py-2 text-right text-xs bg-transparent text-neutral-300 ${isOverBudget ? 'text-red-300' : ''}`}>Real</div>
                                    </div>
                                 </TableCell>
                                 <TableCell className="p-0 border-r border-neutral-800/50">
                                    <div className="grid grid-rows-2 h-full font-medium">
                                       <div className="px-4 py-2 text-right text-xs text-blue-400 border-b border-neutral-800/20">{stats.formatCurr(subTotalB)}</div>
                                       <div className={`px-4 py-2 text-right text-xs text-emerald-400 ${isOverBudget ? '!text-red-400 font-bold' : ''}`}>{stats.formatCurr(subTotalR)}</div>
                                    </div>
                                 </TableCell>
                                 
                                 {/* Months */}
                                 {MONTHS.map((_, i) => {
                                    const b = sub.budget[i];
                                    const r = sub.real[i];
                                    const overMonth = b > 0 && r > b;
                                    
                                    return (
                                       <TableCell key={i} className="p-0 border-r border-neutral-800/30 min-w-[100px]">
                                          <div className="grid grid-rows-2 h-full">
                                             <div className="px-4 py-2 text-right text-xs text-neutral-500 border-b border-neutral-800/20">{b === 0 ? '-' : stats.formatCurr(b)}</div>
                                             <div className={`px-4 py-2 text-right text-xs text-neutral-300 ${overMonth ? 'text-red-300 bg-red-500/10' : ''}`}>{r === 0 ? '-' : stats.formatCurr(r)}</div>
                                          </div>
                                       </TableCell>
                                    );
                                 })}
                              </TableRow>
                           );
                        })}
                      </React.Fragment>
                   ))}
                   
                   {/* Grand Total Footer */}
                   {entries.length > 0 && (
                      <TableRow className="bg-neutral-800 hover:bg-neutral-800 font-bold border-t-2 border-neutral-700">
                         <TableCell className="sticky left-0 bg-neutral-800 z-10 text-lg">Total Gasto IT</TableCell>
                         <TableCell className="text-right text-xs font-normal">
                             <div className="grid grid-rows-3 h-full">
                                 <div className="px-4 py-1 text-neutral-400">Total Bud</div>
                                 <div className="px-4 py-1 text-neutral-200">Total Real</div>
                                 <div className="px-4 py-1 text-purple-400">Dif</div>
                             </div>
                         </TableCell>
                         <TableCell className="text-right text-lg">
                             <div className="grid grid-rows-3 h-full gap-1">
                                 <div className="px-4 py-1 text-sm text-blue-400">{stats.formatCurr(stats.totalBudget)}</div>
                                 <div className="px-4 py-1 text-sm text-emerald-400">{stats.formatCurr(stats.totalReal)}</div>
                                 <div className={`px-4 py-1 text-sm ${stats.varAmount > 0 ? 'text-red-400' : 'text-purple-400'}`}>{stats.formatCurr(stats.varAmount * -1)}</div>
                             </div>
                         </TableCell>
                         
                         {MONTHS.map((_, i) => {
                             // Aggregate totals per month
                             const totalBM = Object.values(stats.pnl).reduce((acc:any, c:any) => acc + c.totalBudgetRow[i], 0);
                             const totalRM = Object.values(stats.pnl).reduce((acc:any, c:any) => acc + c.totalRealRow[i], 0);
                             const difM = totalBM - totalRM; // positive means savings, negative deficit
                             
                             return (
                                 <TableCell key={i} className="p-0 border-r border-neutral-800/30 min-w-[100px]">
                                     <div className="grid grid-rows-3 h-full font-medium">
                                          <div className="px-4 py-1 text-right text-xs text-blue-400">{totalBM === 0 ? '-' : stats.formatCurr(totalBM)}</div>
                                          <div className="px-4 py-1 text-right text-xs text-emerald-400">{totalRM === 0 ? '-' : stats.formatCurr(totalRM)}</div>
                                          <div className={`px-4 py-1 text-right text-xs border-t border-neutral-700/50 ${difM < 0 ? 'text-red-400' : 'text-purple-400'}`}>
                                             {difM === 0 ? '-' : stats.formatCurr(difM)}
                                          </div>
                                     </div>
                                 </TableCell>
                             );
                         })}
                      </TableRow>
                   )}
                 </TableBody>
               </Table>
             </div>
           </CardContent>
        </Card>
        
      </div>
    </div>
  );
}

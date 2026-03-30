# 📊 IT Budget Management WebApp (PRESUPUESTO)

Una plataforma **Next.js Full-Stack** de alto rendimiento diseñada para la gestión financiera y el seguimiento de presupuestos del departamento de IT. Este proyecto permite la ingesta de datos contables (Real) y la comparación mensual contra el presupuesto (Target), ofreciendo una visualización clara del P&L (Profit and Loss).

---

## 🚀 Tecnologías Utilizadas

- **Framework:** [Next.js 15+](https://nextjs.org/) (App Router, Turbopack, React Server Components).
- **Base de Datos:** [SQLite](https://www.sqlite.org/) con [Prisma ORM](https://www.prisma.io/).
- **Estilos:** [Tailwind CSS](https://tailwindcss.com/) con [Shadcn/UI](https://ui.shadcn.com/) para una estética Dark Mode SaaS Premium.
- **Gráficos:** [Recharts](https://recharts.org/) (Bar charts, Donut charts con filtrado global).
- **Procesamiento:** [PapaParse](https://www.papaparse.com/) para parsing de archivos CSV.
- **Iconografía:** [Lucide React](https://lucide.dev/).
- **Tipografía:** Inter (Google Fonts).

---

## ✨ Características Principales

### 📈 Dashboard Financiero Inteligente
- **Resumen KPI:** Visualización de Gasto Real Acumulado, Target Anual, Variación Absoluta y % de cumplimiento del presupuesto con barras de progreso integradas.
- **Gráfico de Barras Sincronizado:** Comparación mensual (Presupuesto vs Real) que responde a los filtros globales del dashboard.
- **Distribución de Costes (Pie Chart):** Identificación del Top 8 de gastos por subcategoría de producto/licencia.

### 🧹 Herramientas de Gestión de Datos
- **Ingesta de CSV Robusta:** Soporte nativo para codificación **ISO-8859-1 (Latin1)**, garantizando que el texto con acentos y caracteres especiales del sector financiero se procese sin errores.
- **Unificador de Conceptos:** Herramienta para normalizar la base de datos fusionando registros con nombres dispares (ej: "Adobe CF" y "Acrobat PRO" → "Adobe Global Suite").
- **Reset de Seguridad:** Sistema de limpieza profunda de la base de datos con doble confirmación de seguridad para empezar de cero rápidamente.

### 📊 Tabla P&L Estática (Sticky Header)
- Visualización detallada de cada línea de gasto contra su presupuesto mensual.
- Resaltado visual condicional: Las desviaciones negativas (gasto > presupuesto) se marcan automáticamente en rojo.
- Scroll horizontal con cabeceras fijas para facilitar el análisis de informes largos.

---

## 🛠 Instalación y Despliegue

1. **Instalar dependencias:**
   ```bash
   npm install
   ```
2. **Preparar base de datos:**
   ```bash
   npx prisma generate
   npx prisma db push
   ```
3. **Ejecutar en desarrollo:**
   ```bash
   npm run dev
   ```
4. **Construir para producción (Build):**
   ```bash
   npm run build
   ```

---

## 🐞 Issues Técnicos Resueltos

A lo largo del desarrollo, se han resuelto los siguientes desafíos:
1. **Hydration Errors:** Corrección de anidamientos HTML inválidos (ej: `<ul>` dentro de `<p>`) siguiendo los estándares estrictos de Next.js.
2. **TypeScript Build Support:** Implementación de tipados personalizados para componentes de Shadcn (`Select`, `Dialog`) y manejo de valores nulos en `onValueChange`.
3. **Currency Handling:** Formateo automático de moneda mediante `Intl.NumberFormat` (Euro / es-ES) y limpieza de cadenas monetarias complejas con símbolos `$` y comas decimales.
4. **Encoding Bug:** Transición de lectura de archivos `file.text()` (UTF-8) a `Buffer (latin1)` para soportar la codificación de los archivos exportados desde ERPs contables.

---

**Desarrollado con ❤️ para la optimización del presupuesto IT.**

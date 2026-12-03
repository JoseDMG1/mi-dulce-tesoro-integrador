import React, { useState, useEffect } from 'react';
import { Calendar, Filter, Search, FileText, PiggyBank, BanknoteArrowUp, BanknoteArrowDown } from 'lucide-react';
//import { mockSales, getDailySummary } from '../data/mockData';
import { DataService } from '../services/dataService';
import type { DailySummary, SaleHistory } from '../types';
import type { CellHookData, Table } from 'jspdf-autotable';
import Chart from './Chart';
import moment from 'moment';
import jsPDF from 'jspdf';
import { autoTable } from 'jspdf-autotable';
// @ts-expect-error asdas
import 'moment/dist/locale/es.js'

// Extend jsPDF type to include autoTable
declare module 'jspdf' {
  interface jsPDF {
    lastAutoTable: Table;
  }
}

const DailyReports: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date();
    const peruOffsetMs = 5 * 60 * 60 * 1000;
    const peruDate = new Date(now.getTime() - peruOffsetMs);
    return peruDate.toISOString().split("T")[0];
  });
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [dailySales, setDailySales] = useState<SaleHistory[]>([]);
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [expenseStats, setExpenseStats] = useState<number>(0);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch data when date changes
  useEffect(() => {
    const fetchDailyData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Ventas
        const salesData = await DataService.getSalesForDate({ date: selectedDate })
        const categories = DataService.getCategoriesFromSales(salesData)
        const summary = DataService.getDailySummary(salesData)

        // Gastos
        const expenses = await DataService.getExpensesSummary(selectedDate, "day");

        setDailySales(salesData);
        setSummary(summary);
        setCategories(categories);
        setExpenseStats(expenses);
      } catch {
        setError('Error al cargar los datos del día');
      } finally {
        setLoading(false);
      }
    };

    fetchDailyData();
  }, [selectedDate]);

  // Filter sales based on category and search term
  const filteredSales = dailySales.filter(sale => {
    const matchesCategory = categoryFilter === 'all' || sale.productCategoryName === categoryFilter;
    return matchesCategory;
  });

  // Category breakdown for the selected date
  const categoryData: { [key: string]: number } = {};

  const chartData = Object.keys(categoryData).map(category => ({
    label: category,
    value: categoryData[category]
  }));

  // Hourly sales simulation
  const hourlyData = Array.from({ length: 24 }, (_, hour) => ({
    label: `${hour}:00`,
    value: Math.floor(Math.random() * 1000) + 100
  }));

  const exportToPDF = () => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;

      // Brand colors
      const brandBrown: [number, number, number] = [118, 47, 29];
      const brandOrange: [number, number, number] = [238, 161, 89];
      const lightBrown: [number, number, number] = [139, 74, 55];
      const cream: [number, number, number] = [255, 249, 241];

      // Header with brand styling
      doc.setFillColor(...brandBrown);
      doc.rect(0, 0, pageWidth, 35, 'F');

      // Company logo area (using text as placeholder)
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(24);
      doc.setFont('helvetica', 'bold');
      doc.text('Mi Dulce Tesoro', 20, 22);

      // Report title
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text('REPORTE DIARIO DE VENTAS', pageWidth - 20, 15, { align: 'right' });
      console.log('Fecha seleccionada para el reporte:', selectedDate);
      const dateFormatted = moment(selectedDate).format('dddd, D [de] MMMM [de] YYYY');
      doc.text(`${dateFormatted.toUpperCase()}`, pageWidth - 20, 25, { align: 'right' });

      // Report info section
      let yPosition = 50;
      doc.setTextColor(...brandBrown);
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('Resumen Ejecutivo', 20, yPosition);

      yPosition += 15;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(80, 80, 80);

      const ganancias = summary ? summary.totalSales - expenseStats : 0;
      const reportInfo = [
        `Fecha: ${dateFormatted}`,
        `Categoría: ${categoryFilter === 'all' ? 'Todas las categorías' : categoryFilter}`,
        `Filtro de búsqueda: ${searchTerm || 'Sin filtro'}`,
        `Fecha de generación: ${new Date().toLocaleDateString('es-ES')}`,
        `Total de ventas analizadas: ${filteredSales.length} de ${dailySales.length}`,
        `Total Gastos: S/ ${expenseStats.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
        `Total Ganancias: S/ ${ganancias.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`
      ];

      reportInfo.forEach((info, index) => {
        doc.text(info, 20, yPosition + (index * 6));
      });

      yPosition += 52;

      // Summary cards section
      if (summary) {
        doc.setFillColor(...cream);
        doc.rect(15, yPosition, pageWidth - 30, 30, 'F');
        doc.setDrawColor(...lightBrown);
        doc.rect(15, yPosition, pageWidth - 30, 30, 'S');

        doc.setTextColor(...brandBrown);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('MÉTRICAS PRINCIPALES', 20, yPosition + 8);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(60, 60, 60);

        const ganancias = summary.totalSales - expenseStats;

        const metrics = [
          `Ventas Totales: S/ ${summary.totalSales.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
          `Total Gastos: S/ ${expenseStats.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
          `Total Ganancias: S/ ${ganancias.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`
        ];

        const metricsPerRow = 2;
        metrics.forEach((metric, index) => {
          const col = index % metricsPerRow;
          const row = Math.floor(index / metricsPerRow);
          const x = 20 + (col * (pageWidth - 40) / metricsPerRow);
          const y = yPosition + 15 + (row * 6);
          doc.text(metric, x, y);
        });

        yPosition += 45;
      }

      // Sales table
      if (filteredSales.length > 0) {
        doc.setTextColor(...brandBrown);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Detalle de Ventas', 20, yPosition);

        yPosition += 10;

        // Prepare table data
        const tableData = filteredSales.map((sale, index) => {
          const total = sale.productPrice * sale.productQuantity;
          const paymentMethod = sale.paymentMethodName === 'transferency' ? 'Transferencia' : 'Efectivo';
          const dateFormatted = new Date(sale.registerDateTime).toLocaleDateString('es-ES');

          return [
            (index + 1).toString(),
            sale.productCategoryName,
            sale.productName,
            `S/ ${sale.productPrice.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
            sale.productQuantity.toString(),
            `S/ ${total.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
            paymentMethod,
            dateFormatted
          ];
        });

        // Calculate totals
        const totalAmount = filteredSales.reduce((sum, sale) => sum + (sale.productPrice * sale.productQuantity), 0);
        const totalQuantity = filteredSales.reduce((sum, sale) => sum + sale.productQuantity, 0);

        // Add totals row
        tableData.push([
          '',
          'TOTAL',
          `${filteredSales.length} productos`,
          '',
          totalQuantity.toString(),
          `S/ ${totalAmount.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
          '',
          ''
        ]);

        autoTable(doc, {
          startY: yPosition,
          head: [['#', 'Categoría', 'Producto', 'Precio', 'Cant.', 'Total', 'Pago', 'Fecha']],
          body: tableData,
          theme: 'grid',
          headStyles: {
            fillColor: brandBrown,
            textColor: [255, 255, 255],
            fontSize: 8,
            fontStyle: 'bold',
            halign: 'center'
          },
          bodyStyles: {
            fontSize: 7,
            textColor: [60, 60, 60]
          },
          alternateRowStyles: {
            fillColor: [250, 250, 250]
          },
          columnStyles: {
            0: { halign: 'center', cellWidth: 10 },
            1: { halign: 'left', cellWidth: 20 },
            2: { halign: 'left', cellWidth: 35 },
            3: { halign: 'right', cellWidth: 20 },
            4: { halign: 'center', cellWidth: 15 },
            5: { halign: 'right', cellWidth: 25 },
            6: { halign: 'center', cellWidth: 20 },
            7: { halign: 'center', cellWidth: 20 }
          },
          styles: {
            lineColor: lightBrown,
            lineWidth: 0.1
          },
          didParseCell: function (data: CellHookData) {
            // Style the totals row
            if (data.row.index === tableData.length - 1) {
              data.cell.styles.fillColor = cream;
              data.cell.styles.fontStyle = 'bold';
              data.cell.styles.textColor = brandBrown;
            }
          }
        });

        yPosition = (doc.lastAutoTable.finalY ?? 0) + 20;
      }

      // Category breakdown section (if we have category data)
      const categoryBreakdown: { [key: string]: { amount: number; count: number } } = {};
      filteredSales.forEach(sale => {
        const category = sale.productCategoryName;
        const amount = sale.productPrice * sale.productQuantity;

        if (!categoryBreakdown[category]) {
          categoryBreakdown[category] = { amount: 0, count: 0 };
        }
        categoryBreakdown[category].amount += amount;
        categoryBreakdown[category].count += 1;
      });

      if (Object.keys(categoryBreakdown).length > 0) {
        // Check if we need a new page
        if (yPosition > pageHeight - 100) {
          doc.addPage();
          yPosition = 30;
        }

        doc.setTextColor(...brandBrown);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Análisis por Categoría', 20, yPosition);

        yPosition += 10;

        const categoryData = Object.keys(categoryBreakdown).map((category, index) => {
          const data = categoryBreakdown[category];
          const totalAmount = Object.values(categoryBreakdown).reduce((sum, cat) => sum + cat.amount, 0);
          const percentage = totalAmount > 0 ? (data.amount / totalAmount) * 100 : 0;

          return [
            (index + 1).toString(),
            category,
            data.count.toString(),
            `S/ ${data.amount.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
            `${percentage.toFixed(1)}%`
          ];
        });

        autoTable(doc, {
          startY: yPosition,
          head: [['#', 'Categoría', 'Ventas', 'Total', '% del Total']],
          body: categoryData,
          theme: 'grid',
          headStyles: {
            fillColor: brandOrange,
            textColor: [255, 255, 255],
            fontSize: 9,
            fontStyle: 'bold',
            halign: 'center'
          },
          bodyStyles: {
            fontSize: 9,
            textColor: [60, 60, 60]
          },
          alternateRowStyles: {
            fillColor: [250, 250, 250]
          },
          columnStyles: {
            0: { halign: 'center', cellWidth: 15 },
            1: { halign: 'left', cellWidth: 60 },
            2: { halign: 'center', cellWidth: 25 },
            3: { halign: 'right', cellWidth: 40 },
            4: { halign: 'center', cellWidth: 25 }
          },
          styles: {
            lineColor: lightBrown,
            lineWidth: 0.1
          }
        });

        yPosition = (doc.lastAutoTable.finalY ?? 0) + 20;
      }

      // Footer
      const footerY = pageHeight - 20;
      doc.setFillColor(...brandBrown);
      doc.rect(0, footerY - 5, pageWidth, 25, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text('Mi Dulce Tesoro - Sistema de Reportes', 20, footerY + 5);
      doc.text(`Generado el ${new Date().toLocaleDateString('es-ES')} a las ${new Date().toLocaleTimeString('es-ES')}`, pageWidth - 20, footerY + 5, { align: 'right' });

      // Analysis and insights section (if space allows)
      if (yPosition < pageHeight - 120) {
        doc.setTextColor(...brandBrown);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('Análisis y Observaciones', 20, yPosition);

        yPosition += 10;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(60, 60, 60);

        const insights = [];

        if (filteredSales.length > 0) {
          const totalAmount = filteredSales.reduce((sum, sale) => sum + (sale.productPrice * sale.productQuantity), 0);
          const averageTicket = totalAmount / filteredSales.length;

          insights.push(`• Se registraron ${filteredSales.length} ventas con un ticket promedio de S/ ${averageTicket.toFixed(2)}.`);

          // Most sold product
          const productSales: { [key: string]: number } = {};
          filteredSales.forEach(sale => {
            productSales[sale.productName] = (productSales[sale.productName] || 0) + sale.productQuantity;
          });

          const topProduct = Object.keys(productSales).reduce((a, b) =>
            productSales[a] > productSales[b] ? a : b, Object.keys(productSales)[0]);

          if (topProduct) {
            insights.push(`• El producto más vendido fue "${topProduct}" con ${productSales[topProduct]} unidades.`);
          }

          // Payment method analysis
          const paymentMethods: { [key: string]: number } = {};
          filteredSales.forEach(sale => {
            const method = sale.paymentMethodName === 'transferency' ? 'Transferencia' : 'Efectivo';
            paymentMethods[method] = (paymentMethods[method] || 0) + 1;
          });

          const preferredPayment = Object.keys(paymentMethods).reduce((a, b) =>
            paymentMethods[a] > paymentMethods[b] ? a : b, Object.keys(paymentMethods)[0]);

          if (preferredPayment) {
            const percentage = ((paymentMethods[preferredPayment] / filteredSales.length) * 100).toFixed(1);
            insights.push(`• El método de pago preferido fue ${preferredPayment} (${percentage}% de las ventas).`);
          }
        }

        if (categoryFilter !== 'all') {
          insights.push(`• Este reporte se enfoca únicamente en la categoría "${categoryFilter}".`);
        } else {
          insights.push(`• Este reporte incluye todas las categorías de productos.`);
        }

        if (searchTerm) {
          insights.push(`• Se aplicó un filtro de búsqueda: "${searchTerm}".`);
        }

        insights.forEach((insight, index) => {
          const lines = doc.splitTextToSize(insight, pageWidth - 40);
          lines.forEach((line: string, lineIndex: number) => {
            doc.text(line, 20, yPosition + (index * 12) + (lineIndex * 4));
          });
        });
      }

      // Generate filename
      const categoryName = categoryFilter !== 'all'
        ? categoryFilter.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()
        : 'todas-categorias';

      const searchFilter = searchTerm
        ? `-filtro-${searchTerm.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}`
        : '';

      const fileName = `reporte-diario-${selectedDate}-${categoryName}${searchFilter}.pdf`;

      // Save the PDF
      doc.save(fileName);

      console.log(`Reporte PDF generado exitosamente: ${fileName}`);

    } catch (error) {
      console.error('Error al generar el PDF:', error);
      alert('Error al generar el archivo PDF. Por favor, intenta nuevamente.');
    }
  };

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6 bg-cream min-h-screen">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-brand-brown border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-brand-brown font-medium">Cargando reporte diario...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6 bg-cream min-h-screen">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6 bg-cream min-h-screen">
        <div className="text-center">
          <p className="text-brand-brown">No hay datos disponibles para esta fecha</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 bg-cream min-h-screen">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-text">Reportes Diarios</h1>
          <p className="text-brand-brown mt-1">Análisis detallado de ventas por día</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={exportToPDF}
            className="bg-brand-brown hover:bg-brand-brown-dark text-cream px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors shadow-md hover:shadow-lg"
            title={filteredSales?.length === 0 ? 'No hay datos para exportar' : 'Exportar reporte a PDF'}
          >
            <FileText className="w-4 h-4" />
            <span>Exportar PDF</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-brand-brown mb-2">
              <Calendar className="w-4 h-4 inline mr-2" />
              Fecha
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-brand-brown focus:border-brand-brown bg-cream/50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-brown mb-2">
              <Filter className="w-4 h-4 inline mr-2" />
              Categoría
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-brand-brown focus:border-brand-brown bg-cream/50"
            >
              <option value="all">Todas las categorías</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-brown mb-2">
              <Search className="w-4 h-4 inline mr-2" />
              Buscar
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Ticket o producto..."
              className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-brand-brown focus:border-brand-brown bg-cream/50"
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Total Ventas */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-brand-brown">Total Ventas</p>
              <p className="text-2xl font-bold text-text mt-2">
                S/ {summary.totalSales.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="bg-brand-brown p-3 rounded-lg shadow-md">
              <BanknoteArrowUp className="w-6 h-6 text-cream" />
            </div>
          </div>
        </div>
        {/* Total Gastos */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-brand-brown">Total Gastos</p>
              <p className="text-2xl font-bold text-text mt-2">
                S/ {expenseStats.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="bg-brand-orange p-3 rounded-lg shadow-md">
              <BanknoteArrowDown className="w-6 h-6 text-cream" />
            </div>
          </div>
        </div>
        {/* Total Ganancias */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-brand-brown">Total Ganancias</p>
                {(() => {
                  const ganancia = summary.totalSales - expenseStats;
                  let color = 'text-green-600';
                  if (ganancia < 0) color = 'text-red-600';
                  else if (ganancia === 0) color = 'text-text';
                  return (
                    <p className={`text-2xl font-bold mt-2 ${color}`}>
                      S/ {ganancia.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                    </p>
                  );
                })()}
            </div>
            <div className="bg-green-100 p-3 rounded-lg shadow-md">
              <PiggyBank className="w-6 h-6 text-green-700" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      {chartData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Chart
            data={chartData}
            type="pie"
            title="Ventas por Categoría"
          />
          <Chart
            data={hourlyData}
            type="bar"
            title="Ventas por Hora (Simulado)"
            height={250}
          />
        </div>
      )}

      {/* Sales Table */}
      <div className="bg-white rounded-lg shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold text-text">Detalle de Ventas</h2>
              <p className="text-brand-brown mt-1">
                {filteredSales.length} de {dailySales.length} ventas
              </p>
            </div>
          </div>
        </div>
        {filteredSales.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-cream/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-brand-brown uppercase tracking-wider">
                    N° Boleta/Factura
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-brand-brown uppercase tracking-wider">
                    Categoría
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-brand-brown uppercase tracking-wider">
                    Producto
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-brand-brown uppercase tracking-wider">
                    Precio
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-brand-brown uppercase tracking-wider">
                    Cantidad
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-brand-brown uppercase tracking-wider">
                    Total
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-brand-brown uppercase tracking-wider">
                    Método de pago
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-brand-brown uppercase tracking-wider">
                    Fecha
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-border">
                {filteredSales.map((sale) => {
                  const word = moment(sale.registerDateTime).calendar()
                  const dateFormatted = `${word.charAt(0).toUpperCase()}${word.slice(1)}`

                  return (
                    <tr key={sale.id} className="hover:bg-cream/30 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-text">
                        {sale.paymentTypeName}-{sale.ticketCode}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-brand-brown">
                        {sale.productCategoryName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-brand-brown">
                        {sale.productName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-text">
                        S/ {(sale.productPrice).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-text">
                        {sale.productQuantity}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-text">
                        S/ {(sale.productQuantity * sale.productPrice).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${sale.paymentMethodName === 'transferency' ? 'bg-green-100 text-green-800' :
                          sale.paymentMethodName === 'cash' ? 'bg-brand-orange/20 text-brand-brown' :
                            'bg-red-100 text-error'
                          }`}>
                          {sale.paymentMethodName === 'transferency' ? 'Transferencia' : 'Efectivo'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-brand-brown">
                        {dateFormatted}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center">
            <p className="text-text-light">No hay ventas que coincidan con los filtros seleccionados</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DailyReports;
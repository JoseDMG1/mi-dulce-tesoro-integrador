import React, { useState, useEffect } from 'react';
import { Calendar, FileText, BanknoteArrowUp, BanknoteArrowDown, PiggyBank } from 'lucide-react';
import type { Category, MonthlyReport } from '../types';
import { DataService } from '../services/dataService';
import Chart from './Chart';
import type { CellHookData, Table } from 'jspdf-autotable';
import jsPDF from 'jspdf';
import { autoTable } from 'jspdf-autotable';

// Extend jsPDF type to include autoTable
declare module 'jspdf' {
  interface jsPDF {
    lastAutoTable: Table;
  }
}

const MonthlyReports: React.FC = () => {
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}`;
  });
  const [statistics, setStatistics] = useState<MonthlyReport>({
    paymentMethods: [],
    products: []
  });
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expenseStats, setExpenseStats] = useState<number>(0);

  useEffect(() => {
    const fetchMonthlyData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [year, month] = selectedMonth.split('-');

        const statistics = await DataService.getMonthlyReport(Number(month), Number(year), selectedCategory !== '' ? selectedCategory : undefined)
        const categoriesFound = await DataService.getCategories()
        // Obtener gastos del mes
        const date = `${year}-${month}-01`;
        const expenses = await DataService.getExpensesSummary(date, "month");

        setStatistics(statistics)
        setCategories(categoriesFound)
        setExpenseStats(expenses)
      } catch (err) {
        console.error('Error fetching monthly data:', err);
        setError('Error al cargar los datos del mes');
      } finally {
        setLoading(false);
      }
    };

    fetchMonthlyData();
  }, [selectedMonth, selectedCategory]);

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6 bg-cream min-h-screen">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-brand-brown border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-brand-brown font-medium">Cargando reporte mensual...</p>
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

  if (!statistics) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6 bg-cream min-h-screen">
        <div className="text-center">
          <p className="text-brand-brown">No hay datos disponibles para este mes</p>
        </div>
      </div>
    );
  }

  const [year, month] = selectedMonth.split('-');
  const monthName = new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('es-ES', {
    month: 'long',
    year: 'numeric'
  });

  const getSaleSummary = () => {
    return statistics.paymentMethods.reduce((acc, items) => acc + items.totalAmountSale, 0)
  }

  // Calcular ganancia mensual
  const totalSales = getSaleSummary();
  const totalExpenses = expenseStats;
  const totalProfit = totalSales - totalExpenses;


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
      doc.text('REPORTE MENSUAL DE VENTAS', pageWidth - 20, 15, { align: 'right' });
      doc.text(`${monthName.toUpperCase()}`, pageWidth - 20, 25, { align: 'right' });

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

      let reportInfo = [
        `Período: ${monthName}`,
        `Categoría: ${selectedCategory || 'Todas las categorías'}`,
        `Fecha de generación: ${new Date().toLocaleDateString('es-ES')}`,
        `Total de productos analizados: ${statistics.products.length}`
      ];
      let metrics: string[] = [];
      const totalUnits = statistics.products.reduce((acc, p) => acc + Number(p.totalQuantitySale), 0);
      const averagePrice = totalUnits > 0 ? totalSales / totalUnits : 0;
      if (!selectedCategory) {
        reportInfo = [
          ...reportInfo,
          `Total Gastos: S/ ${totalExpenses.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
          `Total Ganancias: S/ ${(totalSales - totalExpenses).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`
        ];
        metrics = [
          `Ventas Totales: S/ ${totalSales.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
          `Total Gastos: S/ ${totalExpenses.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
          `Total Ganancias: S/ ${(totalSales - totalExpenses).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
          `Unidades Vendidas: ${totalUnits.toLocaleString()} unidades`,
          `Productos Activos: ${statistics.products.length} productos`
        ];
      } else {
        metrics = [
          `Ventas Totales: S/ ${totalSales.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
          `Unidades Vendidas: ${totalUnits.toLocaleString()} unidades`,
          `Productos Activos: ${statistics.products.length} productos`
        ];
      }

      reportInfo.forEach((info, index) => {
        doc.text(info, 20, yPosition + (index * 6));
      });

      yPosition += !selectedCategory ? 47 : 29;

      // Summary cards section
      doc.setFillColor(...cream);
      doc.rect(15, yPosition, pageWidth - 30, !selectedCategory ? 37 : 25, 'F');
      doc.setDrawColor(...lightBrown);
      doc.rect(15, yPosition, pageWidth - 30, !selectedCategory ? 37 : 25, 'S');

      doc.setTextColor(...brandBrown);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('MÉTRICAS PRINCIPALES', 20, yPosition + 8);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(60, 60, 60);

      const metricsPerRow = 2;
      metrics.forEach((metric, index) => {
        const col = index % metricsPerRow;
        const row = Math.floor(index / metricsPerRow);
        const x = 20 + (col * (pageWidth - 40) / metricsPerRow);
        const y = yPosition + 15 + (row * 6);
        doc.text(metric, x, y);
      });

      yPosition += !selectedCategory ? 45 : 29;

      // Products table
      if (statistics.products.length > 0) {
        doc.setTextColor(...brandBrown);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Detalle de Productos', 20, yPosition +4);

        yPosition += 10;

        // Prepare table data
        const tableData = statistics.products.map((product, index) => {
          const averagePrice = Number(product.totalQuantitySale) > 0
            ? product.totalAmountSale / Number(product.totalQuantitySale)
            : 0;
          const percentage = totalSales > 0
            ? (product.totalAmountSale / totalSales) * 100
            : 0;

          return [
            (index + 1).toString(),
            product.productName,
            product.totalQuantitySale.toLocaleString(),
            `S/ ${product.totalAmountSale.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
            `S/ ${averagePrice.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
            `${percentage.toFixed(1)}%`
          ];
        });

        // Add totals row
        tableData.push([
          '',
          'TOTAL',
          totalUnits.toLocaleString(),
          `S/ ${totalSales.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
          '-',
          '100.0%'
        ]);

        autoTable(doc, {
          startY: yPosition,
          head: [['#', 'Producto', 'Unidades', 'Ventas Totales', 'Precio Unit.', '% Total']],
          body: tableData,
          theme: 'grid',
          headStyles: {
            fillColor: brandBrown,
            textColor: [255, 255, 255],
            fontSize: 9,
            fontStyle: 'bold',
            halign: 'center'
          },
          bodyStyles: {
            fontSize: 8,
            textColor: [60, 60, 60]
          },
          alternateRowStyles: {
            fillColor: [250, 250, 250]
          },
          columnStyles: {
            0: { halign: 'center', cellWidth: 15 },
            1: { halign: 'left', cellWidth: 60 },
            2: { halign: 'center', cellWidth: 25 },
            3: { halign: 'right', cellWidth: 35 },
            4: { halign: 'right', cellWidth: 30 },
            5: { halign: 'center', cellWidth: 20 }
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

      // Payment methods section (if available)
      if (statistics.paymentMethods && statistics.paymentMethods.length > 0) {
        // Check if we need a new page
        if (yPosition > pageHeight - 80) {
          doc.addPage();
          yPosition = 30;
        }

        doc.setTextColor(...brandBrown);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Métodos de Pago', 20, yPosition);

        yPosition += 10;

        const paymentData = statistics.paymentMethods.map((method, index) => [
          (index + 1).toString(),
          method.paymentMethodName,
          `S/ ${method.totalAmountSale.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
          `${((method.totalAmountSale / totalSales) * 100).toFixed(1)}%`
        ]);

        autoTable(doc, {
          startY: yPosition,
          head: [['#', 'Método de Pago', 'Ventas Totales', '% del Total']],
          body: paymentData,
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
            1: { halign: 'left', cellWidth: 80 },
            2: { halign: 'right', cellWidth: 50 },
            3: { halign: 'center', cellWidth: 30 }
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
      if (yPosition < pageHeight - 100) {
        doc.setTextColor(...brandBrown);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('Análisis y Recomendaciones', 20, yPosition);

        yPosition += 10;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(60, 60, 60);

        const insights = [];

        if (statistics.products.length > 0) {
          const topProduct = statistics.products[0];
          const topPercentage = totalSales > 0 ? (topProduct.totalAmountSale / totalSales) * 100 : 0;
          insights.push(`• El producto más vendido es "${topProduct.productName}" con ${topPercentage.toFixed(1)}% de las ventas totales.`);

          if (statistics.products.length > 1) {
            const secondProduct = statistics.products[1];
            insights.push(`• El segundo producto más vendido es "${secondProduct.productName}".`);
          }

          const lowPerformers = statistics.products.filter(p => {
            const percentage = totalSales > 0 ? (p.totalAmountSale / totalSales) * 100 : 0;
            return percentage < 5;
          });

          if (lowPerformers.length > 0) {
            insights.push(`• ${lowPerformers.length} producto(s) representan menos del 5% de las ventas cada uno.`);
          }
        }

        insights.push(`• El ticket promedio del período es de S/ ${averagePrice.toFixed(2)}.`);

        if (selectedCategory) {
          insights.push(`• Este reporte se enfoca únicamente en la categoría "${selectedCategory}".`);
        } else {
          insights.push(`• Este reporte incluye todas las categorías de productos.`);
        }

        insights.forEach((insight, index) => {
          const lines = doc.splitTextToSize(insight, pageWidth - 40);
          lines.forEach((line: string, lineIndex: number) => {
            doc.text(line, 20, yPosition + (index * 12) + (lineIndex * 4));
          });
        });
      }

      // Generate filename
      const categoryName = selectedCategory
        ? selectedCategory.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()
        : 'todas-categorias';

      const fileName = `reporte-mensual-${monthName.replace(/\s+/g, '-').toLowerCase()}-${categoryName}.pdf`;

      // Save the PDF
      doc.save(fileName);

      console.log(`Reporte PDF generado exitosamente: ${fileName}`);

    } catch (error) {
      console.error('Error al generar el PDF:', error);
      alert('Error al generar el archivo PDF. Por favor, intenta nuevamente.');
    }
  };

  const categoryChartData = statistics.products.map(cat => ({
    label: cat.productName,
    value: cat.totalAmountSale
  }));

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 bg-cream min-h-screen">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-text">Reportes Mensuales</h1>
          <p className="text-brand-brown mt-1">Análisis de ventas por categoría - {monthName}</p>
        </div>
        <div className="flex flex-col lg:flex-row">
          <div className="flex items-center my-2 mr-2">
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-brand-brown focus:border-brand-brown bg-cream/50"
            />
          </div>
          <div className="flex items-center my-2 mr-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-brand-brown focus:border-brand-brown bg-cream/50"
            >
              <option value="">Selecciona una categoría</option>
              {
                categories.map(category => (
                  <option key={category.id} value={category.name}>{category.name}</option>
                ))
              }
            </select>
          </div>
          <button
            onClick={exportToPDF}
            disabled={!statistics.products || statistics.products.length === 0}
            className="bg-brand-brown hover:bg-brand-brown-dark text-cream p-2 m-2 lg:py-1 rounded-lg flex items-center space-x-2 transition-colors shadow-md hover:shadow-lg"
            title={statistics.products?.length === 0 ? 'No hay datos para exportar' : 'Exportar reporte a PDF'}
          >
            <FileText className="w-4 h-4" />
            <span>Exportar PDF</span>
          </button>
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
                S/ {totalSales.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-sm text-text-light mt-1">
                {selectedCategory ? `Categoría: ${selectedCategory}` : 'Todas las categorías'}
              </p>
            </div>
            <div className="bg-brand-brown p-3 rounded-lg shadow-md">
              <BanknoteArrowUp className="w-6 h-6 text-cream" />
            </div>
          </div>
        </div>
        {/* Solo mostrar Gastos y Ganancias si no hay categoría seleccionada */}
        {!selectedCategory && <>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-brand-brown">Total Gastos</p>
                <p className="text-2xl font-bold text-text mt-2">
                  S/ {totalExpenses.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="bg-brand-orange p-3 rounded-lg shadow-md">
                <BanknoteArrowDown className="w-6 h-6 text-cream" />
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-brand-brown">Total Ganancias</p>
                  {(() => {
                    let color = 'text-green-600';
                    if (totalProfit < 0) color = 'text-red-600';
                    else if (totalProfit === 0) color = 'text-text';
                    return (
                      <p className={`text-2xl font-bold mt-2 ${color}`}>
                        S/ {totalProfit.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                      </p>
                    );
                  })()}
              </div>
              <div className="bg-green-100 p-3 rounded-lg shadow-md">
                <PiggyBank className="w-6 h-6 text-green-700" />
              </div>
            </div>
          </div>
        </>}
      </div>
      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-1 gap-6 mt-6">
        {categoryChartData.length > 0 ? (
          <Chart
            data={categoryChartData}
            type="pie"
            title={`Distribución de ventas por categoría: ${selectedCategory}`}
          />
        ) : 'No hay ventas'}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-1 gap-1">
        {/* Detailed Category Table */}
        {statistics.products.length > 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-border">
            <div className="p-6 border-b border-border">
              <h2 className="text-xl font-semibold text-text">Detalle por Categoría</h2>
              <p className="text-brand-brown mt-1">Análisis completo de rendimiento por categoría</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-cream/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-brand-brown uppercase tracking-wider">
                      Nombre de producto
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-brand-brown uppercase tracking-wider">
                      Ventas unitarias
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-brand-brown uppercase tracking-wider">
                      Ventas en soles totales
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-border">
                  {statistics.products.map((product) => {
                    return (
                      <tr key={product.productName} className="hover:bg-cream/30 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-text">
                          {product.productName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-brand-brown">
                          {product.totalQuantitySale} Unidad(es)
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-brand-brown">
                          S/ {product.totalAmountSale}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="bg-cream/30">
                  <tr className="font-semibold">
                    <td className="px-6 py-4 text-sm text-text">
                      TOTAL ({statistics.products.length} productos)
                    </td>
                    <td className="px-6 py-4 text-sm text-brand-brown">
                      {statistics.products.reduce((acc, p) => acc + Number(p.totalQuantitySale), 0).toLocaleString()} Unidades
                    </td>
                    <td className="px-6 py-4 text-sm text-brand-brown font-bold">
                      S/ {getSaleSummary().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    </tr>
                </tfoot>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-border p-8 text-center">
            <div className="text-text-light">
              <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold text-text mb-2">No hay ventas registradas</h3>
              <p>No se encontraron ventas para {monthName}</p>
              {selectedCategory && (
                <p className="mt-1">en la categoría <strong>{selectedCategory}</strong></p>
              )}
              <p className="text-sm mt-3">
                Intenta seleccionar un mes diferente o cambiar la categoría.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MonthlyReports;
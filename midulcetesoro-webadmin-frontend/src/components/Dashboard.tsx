import React, { useState, useEffect } from 'react';
import { BanknoteArrowUp, BanknoteArrowDown, PiggyBank, Calendar } from 'lucide-react';
//import { getTodaysSales, getDailySummary } from '../data/mockData';
import type { DailySummary, SaleHistory } from '../types';
import { DataService } from '../services/dataService';
import Chart from './Chart';
import moment from 'moment';
// @ts-expect-error asdas
import 'moment/dist/locale/es.js'

const Dashboard: React.FC = () => {
  const [todaysSales, setTodaysSales] = useState<SaleHistory[]>([]);
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expenseStats, setExpenseStats] = useState<number>(0);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const now = new Date();
      const peruOffsetMs = 5 * 60 * 60 * 1000;
      const peruDate = new Date(now.getTime() - peruOffsetMs);
      const today = peruDate.toISOString().split('T')[0];
      // Ventas y resumen
      const salesData = await DataService.getSalesForDate({ date: today });
      const summaryData = DataService.getDailySummary(salesData);
      // Gastos
      const expenses = await DataService.getExpensesSummary(today, "day");

      setTodaysSales(salesData);
      setSummary(summaryData);
      setExpenseStats(expenses);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Error al cargar los datos del dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6 bg-cream min-h-screen">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-brand-brown border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-brand-brown font-medium">Cargando dashboard...</p>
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
          <p className="text-brand-brown">No hay datos disponibles</p>
        </div>
      </div>
    );
  }

  // Category breakdown for today
  const categoryData: { [key: string]: number } = {};


  const chartData = Object.keys(categoryData).map(category => ({
    label: category,
    value: categoryData[category]
  }));

  // Payment method breakdown
  const paymentData: { [key: string]: number } = {};


  const paymentChartData = Object.keys(paymentData).map(method => ({
    label: method,
    value: paymentData[method]
  }));


  // Cartas de resumen igual que DailyReports
  const summaryCards = [
    {
      title: 'Total Ventas',
      value: `S/ ${summary.totalSales.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: BanknoteArrowUp,
      iconBg: 'bg-brand-brown',
      iconColor: 'text-cream',
    },
    {
      title: 'Total Gastos',
      value: `S/ ${expenseStats.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
      icon: BanknoteArrowDown,
      iconBg: 'bg-brand-orange',
      iconColor: 'text-cream',
    },
    {
      title: 'Total Ganancias',
      value: (() => {
        const ganancia = summary.totalSales - expenseStats;
        let color = 'text-green-600';
        if (ganancia < 0) color = 'text-red-600';
        else if (ganancia === 0) color = 'text-text';
        return <span className={`text-2xl font-bold mt-2 ${color}`}>S/ {ganancia.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</span>;
      })(),
      icon: PiggyBank,
      iconBg: 'bg-green-100',
      iconColor: 'text-green-700',
    },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 bg-cream min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-text">Dashboard</h1>
          <p className="text-brand-brown flex items-center mt-1">
            <Calendar className="w-4 h-4 mr-2" />
            {new Date().toLocaleDateString('es-ES', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {summaryCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-white p-6 rounded-lg shadow-sm border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-brand-brown">{card.title}</p>
                  {typeof card.value === 'string' ? (
                    <p className="text-2xl font-bold text-text mt-2">{card.value}</p>
                  ) : card.value}
                </div>
                <div className={`${card.iconBg} p-3 rounded-lg shadow-md`}>
                  <Icon className={`w-6 h-6 ${card.iconColor}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      {chartData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Chart
            data={chartData}
            type="bar"
            title="Ventas por Categoría (Hoy)"
            height={250}
          />
          {paymentChartData.length > 0 && (
            <Chart
              data={paymentChartData}
              type="pie"
              title="Métodos de Pago (Órdenes)"
            />
          )}
        </div>
      )}

      {/* Recent Sales Table */}
      <div className="bg-white rounded-lg shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <h2 className="text-xl font-semibold text-text">Ventas Recientes</h2>
          <p className="text-brand-brown mt-1">
            {todaysSales.length > 0
              ? `Mostrando ${todaysSales.length} ventas del día`
              : 'No hay ventas registradas hoy'
            }
          </p>
        </div>
        {todaysSales.length > 0 ? (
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
                {todaysSales.map((sale) => {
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
            <p className="text-text-light">No hay ventas registradas para hoy</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
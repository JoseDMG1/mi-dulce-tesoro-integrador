import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import React, { useState, useEffect } from 'react';
import { PlusCircle, Calendar, Loader2 } from 'lucide-react';
import type { Expense } from '../services/api';
import { ApiService } from '../services/api';

const ExpensesReports: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date();
    const peruOffsetMs = 5 * 60 * 60 * 1000;
    const peruDate = new Date(now.getTime() - peruOffsetMs);
    return peruDate.toISOString().split("T")[0];
  });
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filteredExpenses, setFilteredExpenses] = useState<Expense[]>([]);
  const [form, setForm] = useState({
    amount: "",
    location: "",
    source: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);

  // Filtros avanzados
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [filters, setFilters] = useState({
    fromDate: '',
    toDate: '',
    user: '',
    location: '',
    source: '',
  });

  // Cargar gastos desde la API
  useEffect(() => {
    const loadExpenses = async () => {
      const data = await ApiService.getExpenses(selectedDate);
      setExpenses(data);
      setFilteredExpenses(data); // Inicialmente sin filtros
    }
    loadExpenses();
  }, [selectedDate]);
  // Filtrado avanzado local (puedes adaptar para API si lo prefieres)
  const applyAdvancedFilters = () => {
    let filtered = [...expenses];
    if (filters.fromDate) {
      filtered = filtered.filter(exp => exp.registerDatetime >= filters.fromDate);
    }
    if (filters.toDate) {
      filtered = filtered.filter(exp => exp.registerDatetime <= filters.toDate + 'T23:59:59');
    }
    if (filters.user) {
      filtered = filtered.filter(exp => exp.user && exp.user.toLowerCase().includes(filters.user.toLowerCase()));
    }
    if (filters.location) {
      filtered = filtered.filter(exp => exp.location && exp.location.toLowerCase().includes(filters.location.toLowerCase()));
    }
    if (filters.source) {
      filtered = filtered.filter(exp => exp.source && exp.source.toLowerCase().includes(filters.source.toLowerCase()));
    }
    setFilteredExpenses(filtered);
  };

  // Cuando cambian los gastos, re-aplicar filtros
  useEffect(() => {
    applyAdvancedFilters();
    // eslint-disable-next-line
  }, [expenses]);

  // Manejo de cambios en los filtros avanzados
  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  // Manejo de cambios en el formulario
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  // Registro gasto en la API
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.amount) {
      alert("Por favor, completa todos los campos obligatorios");
      return;
    }

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const newExpense = {
      user: user.name,
      registerDatetime: new Date().toISOString(),
      amount: parseFloat(form.amount),
      location: form.location.toLocaleLowerCase(),
      source: form.source.toLowerCase(),
      description: form.description,
    }

    setLoading(true);
    try {
      const created = await ApiService.createExpense(newExpense);

      if (created) {
        const updatedExpenses = await ApiService.getExpenses(selectedDate);
        setExpenses(updatedExpenses);
        setForm({ amount: "", location: "", source: "", description: "" });
        toast.success('¡Gasto registrado exitosamente!', {
          position: 'top-right',
          autoClose: 2500,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
          style: {
            background: '#fff',
            color: '#000',
            border: '2px solid #3e7d3e',
            fontWeight: 600,
          },
          icon: <span>✅</span>,
        });
      } else {
        toast.error('No se pudo registrar el gasto', {
          position: 'top-right',
          autoClose: 2500,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
          style: {
            background: '#fff',
            color: '#000',
            border: '2px solid #a12a28',
            fontWeight: 600,
          },
          icon: <span>❌</span>,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 bg-cream min-h-screen">
      <ToastContainer />
      {/* Header */}
      <div className="flex flex-col justify-between items-start">
        <h1 className="text-3xl font-bold text-text">Reporte de Gastos</h1>
        <p className="text-brand-brown mt-1">Análisis detallado de gastos por día</p>
      </div>

      {/* Formulario */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow-sm border border-border space-y-4"
      >
        <h2 className="text-xl font-semibold text-brand-brown flex items-center space-x-2">
          <PlusCircle className="w-5 h-5" />
          <span>Registrar nuevo gasto</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="amount" className="block text-x font-medium text-brand-brown mb-1">Monto del gasto</label>
            <input
              id="amount"
              type="number"
              name="amount"
              value={form.amount}
              onChange={handleChange}
              placeholder="Ej. 20, 40.5 "
              className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-brand-brown w-full"
              required
            />
          </div>
          <div>
            <label htmlFor="location" className="block text-x font-medium text-brand-brown mb-1">Dónde se hizo el gasto</label>
            <input
              id="location"
              type="text"
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="Ej. Plaza Vea, Mercado"
              className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-brand-brown w-full"
            />
          </div>
          <div>
            <label htmlFor="source" className="block text-x font-medium text-brand-brown mb-1">Procedencia del dinero</label>
            <input
              id="source"
              type="text"
              name="source"
              value={form.source}
              onChange={handleChange}
              placeholder="Ej. Caja, Yape"
              className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-brand-brown w-full"
            />
          </div>
          <div>
            <label htmlFor="description" className="block text-x font-medium text-brand-brown mb-1">Descripción</label>
            <input
              id="description"
              type="text"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Ej. Frutas, Verduras"
              className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-brand-brown w-full"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading} // 👈 Deshabilita el botón si está cargando
          className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg shadow-md transition 
            ${loading ? "bg-brand-brown/70 cursor-not-allowed" : "bg-brand-brown hover:bg-brand-brown-dark text-cream"}`}
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" /> Guardando...
            </>
          ) : (
            "Guardar Gasto"
          )}
        </button>
      </form>

      {/* Filtros básicos y avanzados */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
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
            <button
              type="button"
              className="bg-brand-orange/20 text-brand-brown px-4 py-2 rounded-lg border border-brand-orange/30 hover:bg-brand-orange/40 transition"
              onClick={() => setShowAdvancedFilters((v) => !v)}
            >
              {showAdvancedFilters ? 'Ocultar filtros avanzados' : 'Filtros avanzados'}
            </button>
          </div>
        </div>
        {showAdvancedFilters && (
          <form
            className="mt-6 grid grid-cols-1 md:grid-cols-5 gap-4"
            onSubmit={e => { e.preventDefault(); applyAdvancedFilters(); }}
          >
            <div>
              <label className="block text-xs font-medium text-brand-brown mb-1">Desde</label>
              <input
                type="date"
                name="fromDate"
                value={filters.fromDate}
                onChange={handleFilterChange}
                className="w-full px-2 py-1 border border-border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-brand-brown mb-1">Hasta</label>
              <input
                type="date"
                name="toDate"
                value={filters.toDate}
                onChange={handleFilterChange}
                className="w-full px-2 py-1 border border-border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-brand-brown mb-1">Usuario</label>
              <input
                type="text"
                name="user"
                value={filters.user}
                onChange={handleFilterChange}
                placeholder="Nombre usuario"
                className="w-full px-2 py-1 border border-border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-brand-brown mb-1">Lugar</label>
              <input
                type="text"
                name="location"
                value={filters.location}
                onChange={handleFilterChange}
                placeholder="Lugar"
                className="w-full px-2 py-1 border border-border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-brand-brown mb-1">Procedencia</label>
              <input
                type="text"
                name="source"
                value={filters.source}
                onChange={handleFilterChange}
                placeholder="Procedencia"
                className="w-full px-2 py-1 border border-border rounded-lg"
              />
            </div>
            <div className="md:col-span-5 flex gap-2 mt-2">
              <button
                type="submit"
                className="bg-brand-brown text-cream px-4 py-2 rounded-lg shadow-md hover:bg-brand-brown-dark transition"
              >
                Aplicar filtros
              </button>
              <button
                type="button"
                className="bg-cream border border-border text-brand-brown px-4 py-2 rounded-lg hover:bg-brand-orange/10 transition"
                onClick={() => { setFilters({ fromDate: '', toDate: '', user: '', location: '', source: '' }); setFilteredExpenses(expenses); }}
              >
                Limpiar filtros
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Tabla de gastos */}
      <div className="bg-white rounded-lg shadow-sm border border-border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-cream/50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-brand-brown uppercase">Usuario</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-brand-brown uppercase">Fecha</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-brand-brown uppercase">Monto</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-brand-brown uppercase">Lugar</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-brand-brown uppercase">Procedencia</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-brand-brown uppercase">Descripción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredExpenses.length > 0 ? (
              filteredExpenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-cream/30">
                  <td className="px-4 py-2">{exp.user ?? "-"}</td>
                  <td className="px-6 py-3">{exp.registerDatetime.split('T')[0] || "-"}</td>
                  <td className="px-6 py-3 font-semibold text-text">S/ {exp.amount.toFixed(2)}</td>
                  <td className="px-6 py-3">{exp.location || "-"}</td>
                  <td className="px-6 py-3">{exp.source || "-"}</td>
                  <td className="px-6 py-3">{exp.description || "-"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="text-center py-6 text-text-light">
                  No hay gastos registrados
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ExpensesReports;
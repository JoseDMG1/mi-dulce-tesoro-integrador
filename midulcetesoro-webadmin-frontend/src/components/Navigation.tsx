import { BarChart3, Calendar, ClipboardCheck, DollarSign, GraduationCap, LogOut, Radio, TrendingUp, User } from 'lucide-react';

interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
  userName: string;
}

const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'daily', label: 'Reportes diarios', icon: Calendar },
  { id: 'monthly', label: 'Reportes mensuales', icon: TrendingUp },
  { id: 'expenses', label: 'Gastos', icon: DollarSign },
  { id: 'warehouse', label: 'IoT Almacén', icon: Radio },
  { id: 'closing', label: 'Cierre mensual', icon: ClipboardCheck },
];

export default function Navigation({ activeTab, onTabChange, onLogout, userName }: NavigationProps) {
  const navigationItem = 'flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium';
  const inactive = 'text-text-light hover:bg-cream hover:text-brand-brown';
  return (
    <header className="relative z-30 border-b border-border bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 lg:px-8">
        <img src="/logo-v1.png" alt="Mi Dulce Tesoro" className="h-16 w-36 object-contain" />
        <div className="flex items-center gap-4 text-sm">
          <span className="flex items-center gap-2 text-brand-brown"><User className="h-4 w-4" /> {userName}</span>
          <button onClick={onLogout} className="flex items-center gap-2 text-text-light hover:text-error"><LogOut className="h-4 w-4" /> Salir</button>
        </div>
      </div>
      <nav aria-label="Secciones del panel" className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-5 pb-2 lg:px-8">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} aria-current={activeTab === id ? 'page' : undefined} onClick={() => onTabChange(id)}
            className={`${navigationItem} ${activeTab === id ? 'bg-brand-orange/20 text-brand-brown' : inactive}`}>
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
        <a href="/ronda/" className={`${navigationItem} ${inactive}`}><GraduationCap className="h-4 w-4" /> Capacitación</a>
      </nav>
    </header>
  );
}

import Warehouse from './components/Warehouse';
import MonthlyClosing from './components/MonthlyClosing';
import { useState, useEffect } from 'react';
import Login from './components/Login';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import DailyReports from './components/DailyReports';
import ChatWidget from './components/ChatWidget';
import MonthlyReports from './components/MonthlyReports';
import ExpensesReports from './components/ExpensesReports';
//import { mockUser } from './data/mockData';
import { ApiService } from './services/api';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Verificar si el usuario ya está autenticado al cargar la app
  useEffect(() => {
    const checkAuth = async () => {
      const isAuth = await ApiService.isAuthenticated();
      setIsAuthenticated(isAuth)
      
      // Si hay tokens pero no hay datos de usuario, intentar extraerlos del idToken
      if (isAuth) {
        const savedUser = localStorage.getItem('user_data');
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        } else {
          // En modo mock el token no es un JWT, así que creamos un usuario genérico
          const token = ApiService.getToken();
          if (token) {
            const userData: User = {
              id: 'mock-user',
              email: 'usuario@midulcetesoro.com',
              name: 'Usuario',
              role: 'owner',
            };

            setUser(userData);
            localStorage.setItem('user_data', JSON.stringify(userData));
          }
        }
      }
      
      setLoading(false);
    };

    checkAuth();
  }, []);

  const handleLogin = (userData: User) => {
    setIsAuthenticated(true);
    setUser(userData);
    
    // Guardar datos del usuario en localStorage para persistencia
    localStorage.setItem('user_data', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser(null);
    setActiveTab('dashboard');
    
    // Limpiar todos los datos de autenticación
    ApiService.removeAuthTokens();
    localStorage.removeItem('user_data');
  };

  // Mostrar loading mientras se verifica la autenticación
  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-brand-brown border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-brand-brown font-medium">Verificando autenticación...</p>
          <p className="text-text-light text-sm mt-2">Mi Dulce Tesoro</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'daily':
        return <DailyReports />;
      case 'monthly':
        return <MonthlyReports />;
      case 'warehouse':
        return <Warehouse />;
      case 'closing':
        return <MonthlyClosing />;
      case 'expenses':
        return <ExpensesReports />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-cream">
      <Navigation
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onLogout={handleLogout}
        userName={user?.name || 'Usuario'}
      />
      <main className="pb-8">
        {renderContent()}
      </main>
      <ChatWidget onNavigate={target => {
        if (target === 'training') window.location.assign('/ronda/');
        else setActiveTab(target);
      }} />
    </div>
  );
}

export default App;
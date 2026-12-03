import React, { useState } from 'react';
import { LogIn, Eye, EyeOff, Lock, Mail, AlertCircle, ArrowLeft, CheckCircle } from 'lucide-react';
import { ApiService } from '../services/api';
import type { SignInRequest } from '../services/api';
import type { AuthUser } from '../types';

interface LoginProps {
  onLogin: (userData: AuthUser) => void;
}

type View = 'login' | 'forgot-password' | 'forgot-success';

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [view, setView] = useState<View>('login');

  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot password state
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Por favor, completa todos los campos');
      setLoading(false);
      return;
    }

    try {
      const credentials: SignInRequest = { email: email.trim(), password };
      const response = await ApiService.signIn(credentials);

      if (response.success && response.data) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
        ApiService.setAuthTokens({
          token: response.data.token,
          refreshToken: response.data.refreshToken ?? '',
        });

        onLogin(response.data.user ?? {
          id: 'unknown', email, name: 'Usuario', role: 'user',
        });
      } else {
        setError(response.error || 'Error al iniciar sesión');
      }
    } catch {
      setError('Error inesperado. Por favor, intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(forgotEmail)) {
      setForgotError('Por favor, ingresa un email válido');
      return;
    }

    setForgotLoading(true);
    try {
      const response = await ApiService.requestPasswordChange(forgotEmail.trim());
      if (response.success) {
        setView('forgot-success');
      } else {
        setForgotError(response.error || 'No se pudo enviar el correo. Verifica el email ingresado.');
      }
    } catch {
      setForgotError('Error inesperado. Por favor, intenta nuevamente.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream via-brand-orange-light/20 to-brand-orange/30 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 transform transition-all duration-300 border border-border">

        {/* ── LOGIN VIEW ─────────────────────────────────────── */}
        {view === 'login' && (
          <>
            <div className="text-center mb-8">
              <div className="flex items-center justify-center m-6">
                <img src="/logo.png" alt="Logo de Mi Dulce Tesoro" className="w-full h-full object-contain rounded-lg" />
              </div>
              <h1 className="text-3xl font-bold text-text mb-2">Welcome</h1>
              <p className="text-text">Hola 👋 nos alegra tenerte de vuelta. Ingresa a tu panel de administración</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-text mb-2">Correo</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-light" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-brand-brown focus:border-brand-brown transition-colors bg-cream/50"
                    placeholder="Ingresa tu correo"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text mb-2">Contraseña</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-light" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-12 py-3 border border-border rounded-lg focus:ring-2 focus:ring-brand-brown focus:border-brand-brown transition-colors bg-cream/50"
                    placeholder="Ingresa tu contraseña"
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-text-light hover:text-brand-brown"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Olvidé mi contraseña */}
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => { setView('forgot-password'); setForgotEmail(email); setForgotError(''); }}
                  className="text-sm text-brand-brown hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-error px-4 py-3 rounded-lg flex items-center space-x-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-brown hover:bg-brand-brown-dark text-cream font-semibold py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg hover:shadow-xl"
              >
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 border-2 border-cream border-t-transparent rounded-full animate-spin"></div>
                    <span>Iniciando sesión...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <LogIn className="w-5 h-5" />
                    <span>Iniciar Sesión</span>
                  </div>
                )}
              </button>

              {/* Logifly branding attribution */}
              <div className="flex items-center justify-center gap-1.5 text-xs text-gray-400 mt-3">
                <svg width="14" height="14" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="32" height="32" rx="7" fill="#141414"/>
                  <path d="M16 2.5 L27 6.5 L27 17.5 C27 23.5 22 28.5 16 30 C10 28.5 5 23.5 5 17.5 L5 6.5 Z" fill="white"/>
                  <path d="M12.5 8 L14 8 L14 21 L19 21 L21.5 23.5 L21.5 24.5 L12.5 24.5 L10.5 22.5 L10.5 10 Z" fill="#000"/>
                </svg>
                <span>Autenticado por <strong>Logi<em style={{fontWeight:300,fontStyle:'italic'}}>fly</em></strong></span>
              </div>
            </form>
          </>
        )}

        {view === 'forgot-password' && (
          <>
            <div className="mb-6">
              <button
                onClick={() => { setView('login'); setForgotError(''); }}
                className="flex items-center space-x-2 text-text-light hover:text-brand-brown transition-colors text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Volver al inicio de sesión</span>
              </button>
            </div>

            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-brand-orange/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="w-8 h-8 text-brand-brown" />
              </div>
              <h1 className="text-2xl font-bold text-text mb-2">¿Olvidaste tu contraseña?</h1>
              <p className="text-text-light text-sm">
                Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña.
              </p>
            </div>

            <form onSubmit={handleForgotPassword} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-text mb-2">Correo electrónico</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-light" />
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-brand-brown focus:border-brand-brown transition-colors bg-cream/50"
                    placeholder="tu@correo.com"
                    required
                    disabled={forgotLoading}
                    autoFocus
                  />
                </div>
              </div>

              {forgotError && (
                <div className="bg-red-50 border border-red-200 text-error px-4 py-3 rounded-lg flex items-center space-x-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm">{forgotError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={forgotLoading}
                className="w-full bg-brand-brown hover:bg-brand-brown-dark text-cream font-semibold py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg"
              >
                {forgotLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 border-2 border-cream border-t-transparent rounded-full animate-spin"></div>
                    <span>Enviando...</span>
                  </div>
                ) : (
                  <span>Enviar enlace de recuperación</span>
                )}
              </button>

              {/* Logifly branding attribution */}
              <div className="flex items-center justify-center gap-1.5 text-xs text-gray-400 mt-3">
                <svg width="14" height="14" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="32" height="32" rx="7" fill="#141414"/>
                  <path d="M16 2.5 L27 6.5 L27 17.5 C27 23.5 22 28.5 16 30 C10 28.5 5 23.5 5 17.5 L5 6.5 Z" fill="white"/>
                  <path d="M12.5 8 L14 8 L14 21 L19 21 L21.5 23.5 L21.5 24.5 L12.5 24.5 L10.5 22.5 L10.5 10 Z" fill="#000"/>
                </svg>
                <span>Autenticado por <strong>Logi<em style={{fontWeight:300,fontStyle:'italic'}}>fly</em></strong></span>
              </div>
            </form>
          </>
        )}

        {/* ── SUCCESS VIEW ───────────────────────────────────── */}
        {view === 'forgot-success' && (
          <div className="text-center py-4">
            <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
            <h1 className="text-2xl font-bold text-text mb-3">¡Correo enviado!</h1>
            <p className="text-text-light text-sm mb-2">
              Hemos enviado un enlace de recuperación a:
            </p>
            <p className="font-semibold text-brand-brown mb-6">{forgotEmail}</p>
            <p className="text-text-light text-xs mb-8">
              Revisa tu bandeja de entrada y carpeta de spam. El enlace expira en 24 horas.
            </p>
            <button
              onClick={() => setView('login')}
              className="w-full bg-brand-brown hover:bg-brand-brown-dark text-cream font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Volver al inicio de sesión</span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default Login;

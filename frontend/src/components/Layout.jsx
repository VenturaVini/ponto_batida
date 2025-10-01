import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Home, Clock, Calendar, Users, LogOut, ChevronLeft, Key } from 'lucide-react';

export default function Layout({ children, title, showBack = false }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-primary-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {showBack && (
                <button
                  onClick={() => navigate(-1)}
                  className="p-2 hover:bg-primary-800 rounded-lg transition"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}
              <h1 className="text-xl font-semibold">{title}</h1>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => navigate('/alterar-senha')}
                className="flex items-center space-x-2 px-4 py-2 bg-primary-800 hover:bg-primary-700 rounded-lg transition"
                title="Alterar Senha"
              >
                <Key className="w-5 h-5" />
                <span className="hidden sm:inline">Alterar Senha</span>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 bg-primary-800 hover:bg-primary-700 rounded-lg transition"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg md:hidden">
        <div className="grid grid-cols-4 gap-1 px-2 py-2">
          <button
            onClick={() => navigate('/')}
            className="flex flex-col items-center justify-center py-2 px-3 text-gray-600 hover:text-primary-700 transition"
          >
            <Home className="w-6 h-6" />
            <span className="text-xs mt-1">Início</span>
          </button>
          <button
            onClick={() => navigate('/bater-ponto')}
            className="flex flex-col items-center justify-center py-2 px-3 text-gray-600 hover:text-primary-700 transition"
          >
            <Clock className="w-6 h-6" />
            <span className="text-xs mt-1">Ponto</span>
          </button>
          <button
            onClick={() => navigate('/espelho-ponto')}
            className="flex flex-col items-center justify-center py-2 px-3 text-gray-600 hover:text-primary-700 transition"
          >
            <Calendar className="w-6 h-6" />
            <span className="text-xs mt-1">Espelho</span>
          </button>
          {user?.tipo === 'GESTOR' && (
            <button
              onClick={() => navigate('/gestor')}
              className="flex flex-col items-center justify-center py-2 px-3 text-gray-600 hover:text-primary-700 transition"
            >
              <Users className="w-6 h-6" />
              <span className="text-xs mt-1">Equipe</span>
            </button>
          )}
        </div>
      </nav>

      {/* Spacer para bottom navigation em mobile */}
      <div className="h-20 md:hidden"></div>
    </div>
  );
}

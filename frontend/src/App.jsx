import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import BaterPonto from './pages/BaterPonto';
import EspelhoPonto from './pages/EspelhoPonto';
import GestorDashboard from './pages/GestorDashboard';
import CadastroUsuario from './pages/CadastroUsuario';
import AlterarSenha from './pages/AlterarSenha';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-primary-700 text-xl">Carregando...</div>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" />;
};

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            {user?.tipo === 'GESTOR' ? <GestorDashboard /> : <Dashboard />}
          </PrivateRoute>
        }
      />
      <Route
        path="/bater-ponto"
        element={
          <PrivateRoute>
            <BaterPonto />
          </PrivateRoute>
        }
      />
      <Route
        path="/espelho-ponto"
        element={
          <PrivateRoute>
            <EspelhoPonto />
          </PrivateRoute>
        }
      />
      <Route
        path="/gestor"
        element={
          <PrivateRoute>
            <GestorDashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/cadastro-usuario"
        element={
          <PrivateRoute>
            <CadastroUsuario />
          </PrivateRoute>
        }
      />
      <Route
        path="/alterar-senha"
        element={
          <PrivateRoute>
            <AlterarSenha />
          </PrivateRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

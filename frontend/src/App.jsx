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
import Cadastros from './pages/Cadastros';
import GerenciarUsuarios from './pages/GerenciarUsuarios';
import GerenciarCargos from './pages/GerenciarCargos';
import GerenciarEquipes from './pages/GerenciarEquipes';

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
        path="/cadastros"
        element={
          <PrivateRoute>
            <Cadastros />
          </PrivateRoute>
        }
      />
      <Route
        path="/cadastros/usuarios"
        element={
          <PrivateRoute>
            <GerenciarUsuarios />
          </PrivateRoute>
        }
      />
      <Route
        path="/cadastros/usuario/novo"
        element={
          <PrivateRoute>
            <CadastroUsuario />
          </PrivateRoute>
        }
      />
      <Route
        path="/cadastros/usuario/editar/:id"
        element={
          <PrivateRoute>
            <CadastroUsuario />
          </PrivateRoute>
        }
      />
      <Route
        path="/cadastros/cargos"
        element={
          <PrivateRoute>
            <GerenciarCargos />
          </PrivateRoute>
        }
      />
      <Route
        path="/cadastros/equipes"
        element={
          <PrivateRoute>
            <GerenciarEquipes />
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

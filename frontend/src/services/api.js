import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8007';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token em todas as requisições
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor para refresh token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Se erro 401 e não é retry, tenta refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        const response = await axios.post(`${API_URL}/api/auth/refresh/`, {
          refresh: refreshToken,
        });

        const { access } = response.data;
        localStorage.setItem('access_token', access);

        originalRequest.headers.Authorization = `Bearer ${access}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Se refresh falhar, redireciona para login
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// Auth Service
export const authService = {
  login: async (username, password) => {
    const response = await axios.post(`${API_URL}/api/auth/login/`, {
      username,
      password,
    });
    const { access, refresh } = response.data;
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },

  getCurrentUser: () => api.get('/usuarios/me/'),

  isAuthenticated: () => {
    return !!localStorage.getItem('access_token');
  },
};

// Pontos Service
export const pontosService = {
  baterPonto: (data) => api.post('/pontos/bater/', data),
  getPontosHoje: () => api.get('/pontos/hoje/'),
  getHistorico: (params) => api.get('/pontos/historico/', { params }),
  editarPonto: (id, data) => api.put(`/pontos/${id}/editar/`, data),
};

// Banco de Horas Service
export const bancoHorasService = {
  getSaldo: (params) => api.get('/banco-horas/saldo/', { params }),
  getHistorico: (params) => api.get('/banco-horas/historico/', { params }),
};

// Usuarios Service
export const usuariosService = {
  listar: (params) => api.get('/usuarios/', { params }),
  criar: (data) => api.post('/usuarios/', data),
  editar: (id, data) => api.put(`/usuarios/${id}/`, data),
  deletar: (id) => api.delete(`/usuarios/${id}/`),
  obter: (id) => api.get(`/usuarios/${id}/`),
  alterarSenha: (id, data) => api.put(`/usuarios/${id}/alterar-senha/`, data),
};

// Equipes Service (expandido)
export const equipesService = {
  getMinhaEquipe: () => api.get('/equipes/minha-equipe/'),
  getPontosEquipe: (id, params) => api.get(`/equipes/${id}/pontos/`, { params }),
  listar: (params) => api.get('/equipes/', { params }),
  criar: (data) => api.post('/equipes/', data),
  editar: (id, data) => api.put(`/equipes/${id}/`, data),
  deletar: (id) => api.delete(`/equipes/${id}/`),
  obter: (id) => api.get(`/equipes/${id}/`),
};

// Cargos Service
export const cargosService = {
  listar: (params) => api.get('/cargos/', { params }),
  criar: (data) => api.post('/cargos/', data),
  editar: (id, data) => api.put(`/cargos/${id}/`, data),
  deletar: (id) => api.delete(`/cargos/${id}/`),
  toggleAtivo: (id) => api.post(`/cargos/${id}/toggle-ativo/`),
};

// Abonos Service
export const abonosService = {
  solicitar: (data) => api.post('/pontos/abonos/', data),
  listar: (params) => api.get('/pontos/abonos/', { params }),
  aprovar: (id, data) => api.post(`/pontos/abonos/${id}/aprovar/`, data),
};

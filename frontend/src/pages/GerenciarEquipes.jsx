import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';
import { 
  ArrowLeft, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff,
  Users2,
  Crown
} from 'lucide-react';
import api from '../services/api';

export default function GerenciarEquipes() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [equipes, setEquipes] = useState([]);
  const [gestores, setGestores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingEquipe, setEditingEquipe] = useState(null);
  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    gestor: '',
    ativa: true
  });

  // Verificar se é admin
  if (user?.tipo !== 'ADMIN') {
    navigate('/');
    return null;
  }

  useEffect(() => {
    loadEquipes();
    loadGestores();
  }, []);

  const loadEquipes = async () => {
    try {
      setLoading(true);
      const response = await api.get('/equipes/');
      setEquipes(response.data.results || response.data);
    } catch (error) {
      console.error('Erro ao carregar equipes:', error);
      alert('Erro ao carregar equipes');
    } finally {
      setLoading(false);
    }
  };

  const loadGestores = async () => {
    try {
      const response = await api.get('/usuarios/?tipo=GESTOR');
      setGestores(response.data.results || response.data);
    } catch (error) {
      console.error('Erro ao carregar gestores:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const dados = {
        ...formData,
        gestor: formData.gestor || null
      };

      if (editingEquipe) {
        await api.put(`/equipes/${editingEquipe.id}/`, dados);
      } else {
        await api.post('/equipes/', dados);
      }
      
      setShowModal(false);
      setEditingEquipe(null);
      setFormData({ nome: '', descricao: '', gestor: '', ativa: true });
      loadEquipes();
    } catch (error) {
      console.error('Erro ao salvar equipe:', error);
      alert('Erro ao salvar equipe');
    }
  };

  const handleEdit = (equipe) => {
    setEditingEquipe(equipe);
    setFormData({
      nome: equipe.nome,
      descricao: equipe.descricao || '',
      gestor: equipe.gestor?.id || '',
      ativa: equipe.ativa
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir esta equipe?')) {
      try {
        await api.delete(`/equipes/${id}/`);
        loadEquipes();
      } catch (error) {
        console.error('Erro ao excluir equipe:', error);
        alert('Erro ao excluir equipe');
      }
    }
  };

  const toggleAtiva = async (id) => {
    try {
      const equipe = equipes.find(e => e.id === id);
      await api.patch(`/equipes/${id}/`, { ativa: !equipe.ativa });
      loadEquipes();
    } catch (error) {
      console.error('Erro ao alterar status da equipe:', error);
      alert('Erro ao alterar status da equipe');
    }
  };

  const filteredEquipes = equipes.filter(equipe =>
    equipe.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    equipe.gestor?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    equipe.gestor?.last_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout title="Gerenciar Equipes">
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate('/cadastros')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <h1 className="text-2xl font-bold text-gray-800">
                Gerenciar Equipes
              </h1>
            </div>
            <button
              onClick={() => {
                setEditingEquipe(null);
                setFormData({ nome: '', descricao: '', gestor: '', ativa: true });
                setShowModal(true);
              }}
              className="bg-primary-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-primary-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Nova Equipe</span>
            </button>
          </div>

          {/* Busca */}
          <div className="relative">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nome da equipe ou gestor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Lista de Equipes */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700 mx-auto"></div>
              <p className="mt-4 text-gray-600">Carregando equipes...</p>
            </div>
          ) : filteredEquipes.length === 0 ? (
            <div className="p-8 text-center">
              <Users2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">Nenhuma equipe encontrada</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nome
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Gestor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Descrição
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Membros
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredEquipes.map((equipe) => (
                    <tr key={equipe.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {equipe.nome}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {equipe.gestor ? (
                          <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                              <Crown className="w-4 h-4 text-yellow-600" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {equipe.gestor.first_name} {equipe.gestor.last_name}
                              </div>
                              <div className="text-xs text-gray-500">
                                @{equipe.gestor.username}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">Sem gestor</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600 max-w-xs truncate">
                          {equipe.descricao || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {equipe.total_membros || 0}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          equipe.ativa 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {equipe.ativa ? 'Ativa' : 'Inativa'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEdit(equipe)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded transition-colors"
                            title="Editar equipe"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => toggleAtiva(equipe.id)}
                            className={`p-1 rounded transition-colors ${
                              equipe.ativa 
                                ? 'text-red-600 hover:text-red-900' 
                                : 'text-green-600 hover:text-green-900'
                            }`}
                            title={equipe.ativa ? 'Desativar equipe' : 'Ativar equipe'}
                          >
                            {equipe.ativa ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            onClick={() => handleDelete(equipe.id)}
                            className="text-red-600 hover:text-red-900 p-1 rounded transition-colors"
                            title="Excluir equipe"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 shadow">
            <div className="text-2xl font-bold text-blue-600">
              {equipes.length}
            </div>
            <div className="text-sm text-gray-600">Total de Equipes</div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow">
            <div className="text-2xl font-bold text-green-600">
              {equipes.filter(e => e.ativa).length}
            </div>
            <div className="text-sm text-gray-600">Equipes Ativas</div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow">
            <div className="text-2xl font-bold text-yellow-600">
              {equipes.filter(e => e.gestor).length}
            </div>
            <div className="text-sm text-gray-600">Com Gestor</div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow">
            <div className="text-2xl font-bold text-purple-600">
              {equipes.reduce((total, e) => total + (e.total_membros || 0), 0)}
            </div>
            <div className="text-sm text-gray-600">Total de Membros</div>
          </div>
        </div>
      </div>

      {/* Modal de Criar/Editar */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              {editingEquipe ? 'Editar Equipe' : 'Nova Equipe'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome da Equipe *
                </label>
                <input
                  type="text"
                  required
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Ex: Desenvolvimento Frontend"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Gestor Responsável
                </label>
                <select
                  value={formData.gestor}
                  onChange={(e) => setFormData({ ...formData, gestor: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">Selecione um gestor</option>
                  {gestores.map((gestor) => (
                    <option key={gestor.id} value={gestor.id}>
                      {gestor.first_name} {gestor.last_name} (@{gestor.username})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição
                </label>
                <textarea
                  value={formData.descricao}
                  onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  rows="3"
                  placeholder="Descrição da equipe..."
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="ativa"
                  checked={formData.ativa}
                  onChange={(e) => setFormData({ ...formData, ativa: e.target.checked })}
                  className="w-4 h-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="ativa" className="ml-2 text-sm text-gray-700">
                  Equipe ativa
                </label>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  {editingEquipe ? 'Atualizar' : 'Criar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
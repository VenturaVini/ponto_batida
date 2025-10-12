import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';
import { 
  UserPlus, 
  Users, 
  Briefcase, 
  Users2
} from 'lucide-react';
import { usuariosService, cargosService, equipesService } from '../services/api';

export default function Cadastros() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [estatisticas, setEstatisticas] = useState({
    totalUsuarios: 0,
    usuariosAtivos: 0,
    totalCargos: 0,
    totalEquipes: 0
  });
  const [loading, setLoading] = useState(true);

  // Verificar se é admin
  if (user?.tipo !== 'ADMIN') {
    navigate('/');
    return null;
  }

  useEffect(() => {
    loadEstatisticas();
  }, []);

  const loadEstatisticas = async () => {
    try {
      setLoading(true);
      
      // Carregar dados com tratamento individual de erros
      const estatisticasTemp = {
        totalUsuarios: 0,
        usuariosAtivos: 0,
        totalCargos: 0,
        totalEquipes: 0
      };

      // Tentar carregar usuários
      try {
        const usuariosRes = await usuariosService.listar();
        const usuarios = usuariosRes.data.results || usuariosRes.data || [];
        estatisticasTemp.totalUsuarios = usuarios.length;
        estatisticasTemp.usuariosAtivos = usuarios.filter(u => u.is_active).length;
      } catch (error) {
        console.error('Erro ao carregar usuários:', error);
      }

      // Tentar carregar cargos
      try {
        const cargosRes = await cargosService.listar();
        const cargos = cargosRes.data.results || cargosRes.data || [];
        estatisticasTemp.totalCargos = cargos.length;
      } catch (error) {
        console.error('Erro ao carregar cargos:', error);
      }

      // Tentar carregar equipes
      try {
        const equipesRes = await equipesService.listar();
        const equipes = equipesRes.data.results || equipesRes.data || [];
        estatisticasTemp.totalEquipes = equipes.length;
      } catch (error) {
        console.error('Erro ao carregar equipes:', error);
      }

      setEstatisticas(estatisticasTemp);
    } catch (error) {
      console.error('Erro geral ao carregar estatísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  const cadastroOptions = [
    {
      title: 'Criar Usuário',
      description: 'Cadastrar novo usuário no sistema',
      icon: UserPlus,
      route: '/cadastros/usuario/novo',
      color: 'bg-blue-500',
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-700'
    },
    {
      title: 'Gerenciar Usuários',
      description: 'Listar e editar usuários existentes',
      icon: Users,
      route: '/cadastros/usuarios',
      color: 'bg-green-500',
      bgColor: 'bg-green-100',
      textColor: 'text-green-700'
    },
    {
      title: 'Gerenciar Cargos',
      description: 'Criar e editar cargos/funções',
      icon: Briefcase,
      route: '/cadastros/cargos',
      color: 'bg-purple-500',
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-700'
    },
    {
      title: 'Gerenciar Equipes',
      description: 'Criar e editar equipes',
      icon: Users2,
      route: '/cadastros/equipes',
      color: 'bg-teal-500',
      bgColor: 'bg-teal-100',
      textColor: 'text-teal-700'
    }
  ];

  return (
    <Layout title="Gerenciamento de Cadastros">
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Central de Cadastros
          </h1>
          <p className="text-gray-600">
            Gerencie usuários, cargos e equipes do sistema
          </p>
        </div>

        {/* Grid de Opções */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {cadastroOptions.map((option, index) => {
            const IconComponent = option.icon;
            return (
              <button
                key={index}
                onClick={() => navigate(option.route)}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 transform hover:scale-105 border-l-4 border-transparent hover:border-primary-500 group"
              >
                <div className="flex flex-col items-center space-y-4">
                  {/* Ícone */}
                  <div className={`w-16 h-16 ${option.bgColor} rounded-full flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <IconComponent className={`w-8 h-8 ${option.textColor}`} />
                  </div>
                  
                  {/* Título */}
                  <h3 className="text-lg font-semibold text-gray-800 text-center">
                    {option.title}
                  </h3>
                  
                  {/* Descrição */}
                  <p className="text-sm text-gray-600 text-center leading-relaxed">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Estatísticas Rápidas */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Estatísticas do Sistema
          </h2>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-700 mx-auto"></div>
              <p className="mt-2 text-gray-600">Carregando estatísticas...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-blue-600 font-medium">Total de Usuários</p>
                    <p className="text-xl font-bold text-blue-800">{estatisticas.totalUsuarios}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                    <UserPlus className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-green-600 font-medium">Usuários Ativos</p>
                    <p className="text-xl font-bold text-green-800">{estatisticas.usuariosAtivos}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                    <Briefcase className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-purple-600 font-medium">Total de Cargos</p>
                    <p className="text-xl font-bold text-purple-800">{estatisticas.totalCargos}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-teal-50 to-teal-100 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-teal-500 rounded-lg flex items-center justify-center">
                    <Users2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-teal-600 font-medium">Total de Equipes</p>
                    <p className="text-xl font-bold text-teal-800">{estatisticas.totalEquipes}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
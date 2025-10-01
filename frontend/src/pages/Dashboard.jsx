import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';
import { Clock, Calendar, FileText, Sun, Clock3, UserPlus } from 'lucide-react';
import { bancoHorasService } from '../services/api';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [saldo, setSaldo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSaldo();
  }, []);

  const loadSaldo = async () => {
    try {
      const response = await bancoHorasService.getSaldo();
      setSaldo(response.data);
    } catch (error) {
      console.error('Erro ao carregar saldo:', error);
    } finally {
      setLoading(false);
    }
  };

  const saldoValue = parseFloat(saldo?.saldo_acumulado || 0);
  const isNegative = saldoValue < 0;

  return (
    <Layout title={`Olá, ${user?.first_name || user?.username}`}>
      <div className="space-y-6">
        {/* Card de Saldo */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Meu Saldo de Horas
          </h2>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700 mx-auto"></div>
            </div>
          ) : (
            <div className="text-center">
              <div
                className={`text-6xl font-bold mb-2 ${
                  isNegative ? 'text-red-600' : 'text-primary-600'
                }`}
              >
                {saldo?.saldo_formatado || '+0.00h'}
              </div>
              <p className="text-gray-600">
                {isNegative ? 'Horas negativas' : 'Horas acumuladas'}
              </p>
            </div>
          )}
        </div>

        {/* Grid de Atalhos */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/espelho-ponto')}
            className="bg-white rounded-xl shadow p-6 hover:shadow-lg transition flex flex-col items-center justify-center space-y-3"
          >
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              <Clock3 className="w-8 h-8 text-primary-700" />
            </div>
            <span className="text-sm font-medium text-gray-700">
              Espelho de ponto
            </span>
          </button>

          <button
            onClick={() => navigate('/bater-ponto')}
            className="bg-white rounded-xl shadow p-6 hover:shadow-lg transition flex flex-col items-center justify-center space-y-3"
          >
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              <Clock className="w-8 h-8 text-primary-700" />
            </div>
            <span className="text-sm font-medium text-gray-700">
              Bater ponto
            </span>
          </button>

          {/* Botão de Cadastro - Apenas para ADMIN */}
          {user?.tipo === 'ADMIN' && (
            <button
              onClick={() => navigate('/cadastro-usuario')}
              className="bg-white rounded-xl shadow p-6 hover:shadow-lg transition flex flex-col items-center justify-center space-y-3 border-2 border-primary-200"
            >
              <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center">
                <UserPlus className="w-8 h-8 text-white" />
              </div>
              <span className="text-sm font-medium text-primary-700">
                Cadastrar Usuário
              </span>
            </button>
          )}

          <button
            className="bg-white rounded-xl shadow p-6 hover:shadow-lg transition flex flex-col items-center justify-center space-y-3"
          >
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              <Sun className="w-8 h-8 text-primary-700" />
            </div>
            <span className="text-sm font-medium text-gray-700">Férias</span>
          </button>

          <button
            className="bg-white rounded-xl shadow p-6 hover:shadow-lg transition flex flex-col items-center justify-center space-y-3"
          >
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              <FileText className="w-8 h-8 text-primary-700" />
            </div>
            <span className="text-sm font-medium text-gray-700">
              Solicitar abono
            </span>
          </button>

          <button
            className="bg-white rounded-xl shadow p-6 hover:shadow-lg transition flex flex-col items-center justify-center space-y-3"
          >
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              <Calendar className="w-8 h-8 text-primary-700" />
            </div>
            <span className="text-sm font-medium text-gray-700">
              Histórico
            </span>
          </button>
        </div>
      </div>
    </Layout>
  );
}

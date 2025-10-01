import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { pontosService } from '../services/api';
import { format, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function EspelhoPonto() {
  const [mes, setMes] = useState(new Date().getMonth() + 1);
  const [ano, setAno] = useState(new Date().getFullYear());
  const [pontos, setPontos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistorico();
  }, [mes, ano]);

  const loadHistorico = async () => {
    setLoading(true);
    try {
      const response = await pontosService.getHistorico({ mes, ano });
      setPontos(response.data);
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
    } finally {
      setLoading(false);
    }
  };

  // Agrupa pontos por data
  const pontosPorDia = pontos.reduce((acc, ponto) => {
    if (!acc[ponto.data]) {
      acc[ponto.data] = [];
    }
    acc[ponto.data].push(ponto);
    return acc;
  }, {});

  // Gera todos os dias do mês
  const primeiroDia = new Date(ano, mes - 1, 1);
  const ultimoDia = new Date(ano, mes, 0);
  const diasDoMes = eachDayOfInterval({
    start: primeiroDia,
    end: ultimoDia,
  });

  const formatarHora = (hora) => {
    return format(new Date(`2000-01-01T${hora}`), 'HH:mm');
  };

  const verificarDiaCompleto = (batidas) => {
    return batidas.length >= 4;
  };

  return (
    <Layout title="Espelho de Ponto" showBack>
      <div className="space-y-6">
        {/* Filtros */}
        <div className="bg-white rounded-xl shadow p-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mês
              </label>
              <select
                value={mes}
                onChange={(e) => setMes(parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {format(new Date(2000, i, 1), 'MMMM', { locale: ptBR })}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ano
              </label>
              <select
                value={ano}
                onChange={(e) => setAno(parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {Array.from({ length: 5 }, (_, i) => (
                  <option key={i} value={new Date().getFullYear() - i}>
                    {new Date().getFullYear() - i}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Lista de Dias */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700 mx-auto"></div>
          </div>
        ) : (
          <div className="space-y-3">
            {diasDoMes.map((dia) => {
              const dataFormatada = format(dia, 'yyyy-MM-dd');
              const batidasDoDia = pontosPorDia[dataFormatada] || [];
              const diaCompleto = verificarDiaCompleto(batidasDoDia);
              const diaSemana = format(dia, 'EEEE', { locale: ptBR });
              const isDomingo = dia.getDay() === 0;

              return (
                <div
                  key={dataFormatada}
                  className={`bg-white rounded-xl shadow p-4 ${
                    isDomingo ? 'opacity-50' : ''
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-gray-700 capitalize">
                          {diaSemana}
                        </span>
                        <span className="text-sm text-gray-500">
                          {format(dia, 'dd/MM/yyyy')}
                        </span>
                      </div>
                    </div>
                    {!isDomingo &&
                      batidasDoDia.length > 0 &&
                      (diaCompleto ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <Clock className="w-5 h-5 text-orange-600" />
                      ))}
                  </div>

                  {!isDomingo && batidasDoDia.length > 0 ? (
                    <div className="space-y-2">
                      {batidasDoDia.map((batida) => (
                        <div
                          key={batida.id}
                          className="flex items-center space-x-3 text-sm"
                        >
                          <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                          <span className="text-gray-700">
                            {formatarHora(batida.hora)} -{' '}
                            {batida.tipo_display}
                          </span>
                        </div>
                      ))}

                      {!diaCompleto && (
                        <div className="flex items-center space-x-3 text-sm">
                          <XCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                          <span className="text-red-600">
                            Aguardando {4 - batidasDoDia.length} batida(s)...
                          </span>
                        </div>
                      )}
                    </div>
                  ) : !isDomingo ? (
                    <div className="text-sm text-gray-500">
                      Sem registros
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500">Domingo</div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}

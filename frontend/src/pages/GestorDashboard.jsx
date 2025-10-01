import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';
import { User, Clock, CheckCircle, XCircle, MapPin } from 'lucide-react';
import { equipesService } from '../services/api';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function GestorDashboard() {
  const { user } = useAuth();
  const [equipe, setEquipe] = useState(null);
  const [pontos, setPontos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dataFiltro, setDataFiltro] = useState(
    format(new Date(), 'yyyy-MM-dd')
  );

  useEffect(() => {
    loadEquipe();
  }, []);

  useEffect(() => {
    if (equipe) {
      loadPontosEquipe();
    }
  }, [dataFiltro, equipe]);

  const loadEquipe = async () => {
    try {
      const response = await equipesService.getMinhaEquipe();
      setEquipe(response.data);
    } catch (error) {
      console.error('Erro ao carregar equipe:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPontosEquipe = async () => {
    try {
      const response = await equipesService.getPontosEquipe(equipe.id, {
        data: dataFiltro,
      });
      setPontos(response.data);
    } catch (error) {
      console.error('Erro ao carregar pontos:', error);
    }
  };

  // Agrupa pontos por usuário
  const pontosPorUsuario = pontos.reduce((acc, ponto) => {
    if (!acc[ponto.usuario]) {
      acc[ponto.usuario] = {
        usuario_nome: ponto.usuario_nome,
        batidas: [],
      };
    }
    acc[ponto.usuario].batidas.push(ponto);
    return acc;
  }, {});

  const calcularHorasTrabalhadas = (batidas) => {
    if (batidas.length < 2) return '0h00min';

    const ordenadas = [...batidas].sort((a, b) =>
      a.hora.localeCompare(b.hora)
    );

    if (batidas.length === 2) {
      const diff = calcularDiferencaHoras(
        ordenadas[0].hora,
        ordenadas[1].hora
      );
      return formatarHoras(diff);
    }

    if (batidas.length >= 4) {
      const manha = calcularDiferencaHoras(
        ordenadas[0].hora,
        ordenadas[1].hora
      );
      const tarde = calcularDiferencaHoras(
        ordenadas[2].hora,
        ordenadas[3].hora
      );
      return formatarHoras(manha + tarde);
    }

    return '...';
  };

  const calcularDiferencaHoras = (horaInicio, horaFim) => {
    const [h1, m1] = horaInicio.split(':').map(Number);
    const [h2, m2] = horaFim.split(':').map(Number);
    return (h2 - h1) * 60 + (m2 - m1);
  };

  const formatarHoras = (minutos) => {
    const h = Math.floor(minutos / 60);
    const m = minutos % 60;
    return `${h}h${m.toString().padStart(2, '0')}min`;
  };

  const getStatusBatida = (batidas) => {
    if (batidas.length === 0)
      return { texto: 'Sem batidas', cor: 'text-gray-600' };
    if (batidas.length >= 4)
      return { texto: 'Completo', cor: 'text-green-600' };
    const ultimaBatida = batidas[batidas.length - 1];
    if (ultimaBatida.tipo === 'SAIDA_ALMOCO' || ultimaBatida.tipo === 'SAIDA')
      return { texto: 'Aguardando retorno...', cor: 'text-orange-600' };
    return { texto: 'Trabalhando...', cor: 'text-green-600' };
  };

  if (loading) {
    return (
      <Layout title="Minha Equipe">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700 mx-auto"></div>
        </div>
      </Layout>
    );
  }

  if (!equipe) {
    return (
      <Layout title="Minha Equipe">
        <div className="text-center py-12">
          <p className="text-gray-600">Você não gerencia nenhuma equipe.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Minha Equipe">
      <div className="space-y-6">
        {/* Header com filtro de data */}
        <div className="bg-white rounded-xl shadow p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-700">
              {equipe.nome}
            </h2>
            <span className="text-sm text-gray-600">
              {equipe.total_membros} membros
            </span>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data
            </label>
            <input
              type="date"
              value={dataFiltro}
              onChange={(e) => setDataFiltro(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        {/* Cards de funcionários */}
        <div className="space-y-4">
          {equipe.membros && equipe.membros.length > 0 ? (
            equipe.membros.map((membro) => {
              const batidasUsuario =
                pontosPorUsuario[membro.id]?.batidas || [];
              const status = getStatusBatida(batidasUsuario);
              const horasTrabalhadas =
                calcularHorasTrabalhadas(batidasUsuario);

              return (
                <div
                  key={membro.id}
                  className="bg-white rounded-xl shadow-md border-2 border-gray-200 p-5"
                >
                  {/* Header do Card */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-primary-700" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {membro.nome_completo}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Saldo: +2h30min
                        </p>
                      </div>
                    </div>
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>

                  {/* Horário atual */}
                  <div className="flex items-center space-x-2 mb-4">
                    <Clock className="w-5 h-5 text-gray-600" />
                    <span className="text-2xl font-bold text-gray-900">
                      {format(new Date(), 'HH:mm:ss')}
                    </span>
                  </div>

                  {/* Status */}
                  <div className="mb-4">
                    <div className={`text-sm font-medium ${status.cor}`}>
                      {status.texto}
                    </div>
                  </div>

                  {/* Data */}
                  <div className="mb-4 flex items-center space-x-2 text-sm text-gray-600">
                    <span>📅</span>
                    <span>
                      Hoje -{' '}
                      {format(new Date(dataFiltro), "dd'/'MM'/'yyyy", {
                        locale: ptBR,
                      })}
                    </span>
                  </div>

                  {/* Batidas */}
                  <div className="space-y-3 mb-4">
                    {batidasUsuario.length > 0 ? (
                      batidasUsuario
                        .sort((a, b) => a.hora.localeCompare(b.hora))
                        .map((batida, index) => (
                          <div
                            key={batida.id}
                            className="border border-gray-200 rounded-lg p-3 bg-gray-50"
                          >
                            <div className="flex items-center space-x-2 mb-1">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                              <span className="text-gray-900 font-medium">
                                {format(
                                  new Date(`2000-01-01T${batida.hora}`),
                                  'HH:mm'
                                )}{' '}
                                - {batida.tipo_display}
                              </span>
                            </div>
                            {batida.tem_localizacao && (
                              <div className="flex items-start space-x-2 ml-6 mt-1">
                                <MapPin className="w-3 h-3 text-primary-600 mt-0.5 flex-shrink-0" />
                                <div className="text-xs text-gray-600">
                                  {batida.endereco ? (
                                    <span>{batida.endereco}</span>
                                  ) : (
                                    <span>
                                      Lat: {parseFloat(batida.latitude).toFixed(6)},
                                      Long: {parseFloat(batida.longitude).toFixed(6)}
                                    </span>
                                  )}
                                  {batida.latitude && batida.longitude && (
                                    <a
                                      href={`https://www.google.com/maps?q=${batida.latitude},${batida.longitude}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="ml-2 text-primary-600 hover:text-primary-800 underline"
                                    >
                                      Ver no mapa
                                    </a>
                                  )}
                                </div>
                              </div>
                            )}
                            {!batida.tem_localizacao && (
                              <div className="flex items-center space-x-2 ml-6 mt-1">
                                <span className="text-xs text-gray-400 italic">
                                  Sem localização
                                </span>
                              </div>
                            )}
                          </div>
                        ))
                    ) : (
                      <div className="text-sm text-gray-500">
                        Nenhuma batida registrada
                      </div>
                    )}

                    {batidasUsuario.length > 0 &&
                      batidasUsuario.length < 4 && (
                        <div className="flex items-center space-x-2 text-sm">
                          <XCircle className="w-4 h-4 text-red-600" />
                          <span className="text-red-600">
                            Aguardando saída...
                          </span>
                        </div>
                      )}
                  </div>

                  {/* Horas trabalhadas */}
                  <div className="flex items-center space-x-2 text-sm">
                    <span>⏱️</span>
                    <span className="text-gray-700">
                      Trabalhadas: {horasTrabalhadas}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-8 text-gray-600">
              Nenhum membro na equipe
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

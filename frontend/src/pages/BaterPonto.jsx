import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';
import MapComponent from '../components/MapComponent';
import { Clock, MapPin, CheckCircle, XCircle } from 'lucide-react';
import { pontosService } from '../services/api';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function BaterPonto() {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [batidas, setBatidas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [endereco, setEndereco] = useState('Localização desativada');
  const [loadingEndereco, setLoadingEndereco] = useState(false);
  const [localizacaoAtivada, setLocalizacaoAtivada] = useState(false);
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    loadBatidasHoje();

    // Verifica preferência salva no localStorage
    const prefLocalizacao = localStorage.getItem('localizacao_ativada');
    if (prefLocalizacao === 'true') {
      setLocalizacaoAtivada(true);
      obterLocalizacaoAtual();
    }

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Quando o toggle muda, salva preferência e atualiza localização
    localStorage.setItem('localizacao_ativada', localizacaoAtivada);

    if (localizacaoAtivada) {
      obterLocalizacaoAtual();
    } else {
      setEndereco('Localização desativada');
      setLoadingEndereco(false);
    }
  }, [localizacaoAtivada]);

  const obterLocalizacaoAtual = async () => {
    setLoadingEndereco(true);

    if (!navigator.geolocation) {
      setEndereco('Geolocalização não suportada pelo navegador');
      setLoadingEndereco(false);
      return;
    }

    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        });
      });

      const { latitude, longitude } = position.coords;
      
      // Salvar as coordenadas nos estados
      setLatitude(latitude);
      setLongitude(longitude);

      // Geocodificação reversa usando OpenStreetMap Nominatim (gratuito)
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
          {
            headers: {
              'Accept-Language': 'pt-BR',
              'User-Agent': 'SistemaPonto/1.0'
            }
          }
        );

        if (response.ok) {
          const data = await response.json();

          // Formata o endereço de forma legível
          const address = data.address;
          let enderecoFormatado = '';

          if (address.road) {
            enderecoFormatado += address.road;
            if (address.house_number) {
              enderecoFormatado += ', ' + address.house_number;
            }
          } else if (address.suburb) {
            enderecoFormatado += address.suburb;
          } else if (address.neighbourhood) {
            enderecoFormatado += address.neighbourhood;
          }

          if (address.city || address.town || address.village) {
            enderecoFormatado += ' - ' + (address.city || address.town || address.village);
          }

          if (address.state) {
            enderecoFormatado += ', ' + address.state;
          }

          setEndereco(enderecoFormatado || `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
        } else {
          setEndereco(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
        }
      } catch (geoError) {
        console.log('Erro na geocodificação:', geoError);
        setEndereco(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
      }
    } catch (error) {
      console.log('Erro ao obter localização:', error);
      if (error.code === 1) {
        setEndereco('Permissão de localização negada');
      } else if (error.code === 2) {
        setEndereco('Localização indisponível');
      } else if (error.code === 3) {
        setEndereco('Tempo esgotado ao obter localização');
      } else {
        setEndereco('Localização não disponível');
      }
    } finally {
      setLoadingEndereco(false);
    }
  };

  const loadBatidasHoje = async () => {
    try {
      const response = await pontosService.getPontosHoje();
      setBatidas(response.data);
    } catch (error) {
      console.error('Erro ao carregar batidas:', error);
    }
  };

  const handleBaterPonto = async () => {
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      let dadosPonto = {};

      // Só tenta obter localização se estiver ativada
      if (localizacaoAtivada && navigator.geolocation) {
        try {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 5000,
              maximumAge: 0
            });
          });

          // Arredonda para 7 casas decimais (~1cm de precisão)
          dadosPonto.latitude = parseFloat(position.coords.latitude.toFixed(7));
          dadosPonto.longitude = parseFloat(position.coords.longitude.toFixed(7));
          dadosPonto.endereco = endereco !== 'Obtendo localização...' ? endereco : '';
        } catch (error) {
          console.log('Erro ao obter localização para ponto:', error);
        }
      }

      await pontosService.baterPonto(dadosPonto);
      setMessage({ type: 'success', text: 'Ponto registrado com sucesso!' });
      await loadBatidasHoje();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.detail || 'Erro ao registrar ponto',
      });
    } finally {
      setLoading(false);
    }
  };

  const getTipoBatidaIcon = (tipo) => {
    switch (tipo) {
      case 'ENTRADA':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'SAIDA_ALMOCO':
        return <XCircle className="w-5 h-5 text-orange-600" />;
      case 'RETORNO_ALMOCO':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'SAIDA':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-600" />;
    }
  };

  return (
    <Layout title="Ponto" showBack>
      <div className="space-y-6">
        {/* Card Principal */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          {/* Layout com/sem mapa */}
          <div className={`${localizacaoAtivada ? 'grid grid-cols-1 lg:grid-cols-2 gap-8' : ''}`}>
            {/* Painel Principal */}
            <div className="space-y-8">
              {/* Relógio */}
              <div className="text-center">
                <div className="text-6xl font-bold text-primary-900 mb-2">
                  {format(currentTime, 'HH:mm:ss')}
                </div>
                <div className="text-lg text-gray-600">
                  {format(currentTime, "EEEE, dd 'de' MMMM 'de' yyyy", {
                    locale: ptBR,
                  })}
                </div>
              </div>

              {/* Botão de Bater Ponto */}
              <div className="flex justify-center">
                <button
                  onClick={handleBaterPonto}
                  disabled={loading || batidas.length >= 4}
                  className="w-64 h-64 bg-gradient-to-br from-primary-600 to-primary-800 hover:from-primary-700 hover:to-primary-900 disabled:from-gray-400 disabled:to-gray-500 rounded-full shadow-2xl flex flex-col items-center justify-center text-white transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:cursor-not-allowed"
                >
                  <Clock className="w-20 h-20 mb-4" />
                  <span className="text-2xl font-bold">Bater ponto</span>
                  <span className="text-sm mt-2">
                    {loading
                      ? 'Registrando...'
                      : batidas.length >= 4
                      ? 'Limite atingido'
                      : 'Clique para registrar'}
                  </span>
                </button>
              </div>

              {/* Mensagem de Feedback */}
              {message.text && (
                <div
                  className={`p-4 rounded-lg ${
                    message.type === 'success'
                      ? 'bg-green-50 text-green-800 border border-green-200'
                      : 'bg-red-50 text-red-800 border border-red-200'
                  }`}
                >
                  {message.text}
                </div>
              )}

              {/* Configurações */}
              <div className="flex flex-col items-center justify-center space-y-3">
                {/* Toggle de Localização */}
                <div className="flex items-center justify-center">
                  <span className="text-sm text-gray-600 mr-3">Localização:</span>
                  <button
                    onClick={() => {
                      const novoEstado = !localizacaoAtivada;
                      setLocalizacaoAtivada(novoEstado);
                      if (!novoEstado) {
                        // Resetar coordenadas quando desativar
                        setLatitude(null);
                        setLongitude(null);
                        setEndereco('Localização desativada');
                      }
                    }}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      localizacaoAtivada ? 'bg-primary-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        localizacaoAtivada ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <span className={`ml-3 text-sm font-medium ${localizacaoAtivada ? 'text-primary-700' : 'text-gray-500'}`}>
                    {localizacaoAtivada ? 'Ativada' : 'Desativada'}
                  </span>
                </div>

                {/* Endereço */}
                {localizacaoAtivada && (
                  <div className="flex flex-col items-center text-gray-600">
                    <div className="flex items-center mb-2">
                      <MapPin className="w-5 h-5 mr-2 text-primary-600" />
                      <span className="font-medium">Localização Atual</span>
                    </div>
                    <div className="text-sm text-center px-4">
                      {loadingEndereco ? (
                        <div className="flex items-center">
                          <svg className="animate-spin h-4 w-4 mr-2 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Obtendo localização...
                        </div>
                      ) : (
                        <span className={endereco.includes('não') || endereco.includes('negada') || endereco.includes('indisponível') ? 'text-orange-600' : 'text-gray-700'}>
                          {endereco}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Painel do Mapa */}
            {localizacaoAtivada && (
              <div className="space-y-4">
                <div className="flex items-center justify-center">
                  <h3 className="text-lg font-semibold text-gray-700 flex items-center">
                    <MapPin className="w-5 h-5 mr-2 text-primary-600" />
                    Mapa da Localização
                  </h3>
                </div>
                <div className="h-96 lg:h-full min-h-[400px]">
                  <MapComponent 
                    latitude={latitude} 
                    longitude={longitude} 
                    endereco={endereco}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Batidas do dia */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Batidas do dia
          </h2>

          {batidas.length === 0 ? (
            <p className="text-center text-gray-500 py-8">
              Nenhuma batida registrada hoje
            </p>
          ) : (
            <div className="space-y-3">
              {batidas.map((batida) => (
                <div
                  key={batida.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    {getTipoBatidaIcon(batida.tipo)}
                    <div>
                      <div className="font-medium text-gray-900">
                        {batida.tipo_display}
                      </div>
                      <div className="text-sm text-gray-500">
                        {format(new Date(`2000-01-01T${batida.hora}`), 'HH:mm')}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {batidas.length > 0 && batidas.length < 4 && (
            <div className="mt-4 text-center text-sm text-gray-600">
              {4 - batidas.length} batida(s) restante(s) hoje
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

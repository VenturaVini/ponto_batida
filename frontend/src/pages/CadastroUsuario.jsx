import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';
import { User, Save, X, ArrowLeft } from 'lucide-react';
import api, { cargosService, usuariosService } from '../services/api';

export default function CadastroUsuario() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams(); // Para edição
  const isEditing = !!id;

  // Redireciona se não for admin
  useEffect(() => {
    if (user && user.tipo !== 'ADMIN') {
      navigate('/');
    }
  }, [user, navigate]);

  const [equipes, setEquipes] = useState([]);
  const [cargos, setCargos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState({ checking: false, exists: null, message: '' });
  const [cpfStatus, setCpfStatus] = useState({ checking: false, exists: null, message: '' });
  const [emailStatus, setEmailStatus] = useState({ checking: false, exists: null, message: '' });

  const [formData, setFormData] = useState({
    username: '',
    password: isEditing ? '' : 'admin123', // Senha padrão apenas para novo usuário
    first_name: '',
    last_name: '',
    email: '',
    cpf: '',
    tipo: 'FUNCIONARIO',
    cargo: '',
    equipe: '',
    jornada_semanal: '40.00',
    trabalha_sabado: false,
    data_admissao: new Date().toISOString().split('T')[0], // Hoje por padrão
  });

  useEffect(() => {
    loadEquipes();
    loadCargos();
    if (isEditing) {
      loadUsuario();
    }
  }, [isEditing]);

  const loadUsuario = async () => {
    try {
      setLoading(true);
      const response = await usuariosService.obter(id);
      const userData = response.data;
      
      setFormData({
        username: userData.username,
        password: '', // Não carregar senha
        first_name: userData.first_name,
        last_name: userData.last_name,
        email: userData.email,
        cpf: userData.cpf,
        tipo: userData.tipo,
        cargo: userData.cargo?.id || '',
        equipe: userData.equipe?.id || '',
        jornada_semanal: userData.jornada_semanal,
        trabalha_sabado: userData.trabalha_sabado,
        data_admissao: userData.data_admissao || new Date().toISOString().split('T')[0],
      });
    } catch (error) {
      console.error('Erro ao carregar usuário:', error);
      setMessage({ type: 'error', text: 'Erro ao carregar dados do usuário' });
    } finally {
      setLoading(false);
    }
  };

  const loadEquipes = async () => {
    try {
      const response = await api.get('/equipes/');
      setEquipes(response.data.results || response.data);
    } catch (error) {
      console.error('Erro ao carregar equipes:', error);
    }
  };

  const loadCargos = async () => {
    try {
      const response = await cargosService.listar({ apenas_ativos: 'true' });
      setCargos(response.data.results || response.data);
    } catch (error) {
      console.error('Erro ao carregar cargos:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let finalValue = type === 'checkbox' ? checked : value;

    // Força username para minúsculas e verifica disponibilidade
    if (name === 'username') {
      finalValue = value.toLowerCase();
      checkUsernameAvailability(finalValue);
    }

    // Verifica CPF
    if (name === 'cpf') {
      finalValue = value.replace(/\D/g, ''); // Remove não numéricos
      if (finalValue.length === 11) {
        checkCpfAvailability(finalValue);
      } else {
        setCpfStatus({ checking: false, exists: null, message: '' });
      }
    }

    // Verifica Email
    if (name === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (emailRegex.test(value)) {
        checkEmailAvailability(value);
      } else {
        setEmailStatus({ checking: false, exists: null, message: '' });
      }
    }

    setFormData((prev) => ({
      ...prev,
      [name]: finalValue,
    }));
  };

  // Debounce para verificação de username
  const checkUsernameAvailability = (() => {
    let timeoutId;
    return (username) => {
      // Limpa o timeout anterior
      clearTimeout(timeoutId);

      // Se username vazio ou muito curto, limpa status
      if (!username) {
        setUsernameStatus({ checking: false, exists: null, message: '' });
        return;
      }

      if (username.length < 5) {
        setUsernameStatus({
          checking: false,
          exists: null,
          message: '⚠️ Mínimo de 5 caracteres',
        });
        return;
      }

      // Define status como "verificando"
      setUsernameStatus({ checking: true, exists: null, message: 'Verificando...' });

      // Aguarda 800ms antes de fazer a requisição
      timeoutId = setTimeout(async () => {
        try {
          const response = await api.get(`/usuarios/?username=${username}`);
          const exists = response.data.results?.length > 0 || response.data.length > 0;

          if (exists) {
            setUsernameStatus({
              checking: false,
              exists: true,
              message: '❌ Usuário já existe. Escolha outro.',
            });
          } else {
            setUsernameStatus({
              checking: false,
              exists: false,
              message: '✅ Usuário disponível',
            });
          }
        } catch (error) {
          setUsernameStatus({
            checking: false,
            exists: null,
            message: '⚠️ Erro ao verificar disponibilidade',
          });
        }
      }, 800);
    };
  })();

  // Verificação de CPF
  const checkCpfAvailability = async (cpf) => {
    setCpfStatus({ checking: true, exists: null, message: 'Verificando...' });

    try {
      const response = await api.get(`/usuarios/?cpf=${cpf}`);
      const exists = response.data.results?.length > 0 || response.data.length > 0;

      if (exists) {
        setCpfStatus({
          checking: false,
          exists: true,
          message: '❌ CPF já cadastrado no sistema',
        });
      } else {
        setCpfStatus({
          checking: false,
          exists: false,
          message: '✅ CPF disponível',
        });
      }
    } catch (error) {
      setCpfStatus({
        checking: false,
        exists: null,
        message: '⚠️ Erro ao verificar CPF',
      });
    }
  };

  // Verificação de Email
  const checkEmailAvailability = async (email) => {
    setEmailStatus({ checking: true, exists: null, message: 'Verificando...' });

    try {
      const response = await api.get(`/usuarios/?email=${email}`);
      const exists = response.data.results?.length > 0 || response.data.length > 0;

      if (exists) {
        setEmailStatus({
          checking: false,
          exists: true,
          message: '❌ E-mail já cadastrado',
        });
      } else {
        setEmailStatus({
          checking: false,
          exists: false,
          message: '✅ E-mail disponível',
        });
      }
    } catch (error) {
      setEmailStatus({
        checking: false,
        exists: null,
        message: '⚠️ Erro ao verificar e-mail',
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Para edição, não verifica conflitos se os dados não mudaram
    if (!isEditing) {
      // Valida se username ou CPF já existem apenas para novo usuário
      if (usernameStatus.exists === true) {
        setMessage({ type: 'error', text: 'O username já está em uso. Escolha outro.' });
        return;
      }

      if (cpfStatus.exists === true) {
        setMessage({ type: 'error', text: 'O CPF já está cadastrado no sistema.' });
        return;
      }

      if (emailStatus.exists === true) {
        setMessage({ type: 'error', text: 'O e-mail já está cadastrado no sistema.' });
        return;
      }
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // Prepara dados para envio
      const dadosEnvio = { ...formData };

      // Se não selecionou equipe ou cargo, remove do objeto
      if (!dadosEnvio.equipe) {
        delete dadosEnvio.equipe;
      }
      if (!dadosEnvio.cargo) {
        delete dadosEnvio.cargo;
      }

      // Remove senha vazia para edição
      if (isEditing && !dadosEnvio.password) {
        delete dadosEnvio.password;
      }

      if (isEditing) {
        // Atualiza usuário
        await usuariosService.editar(id, dadosEnvio);
        setMessage({ type: 'success', text: 'Usuário atualizado com sucesso!' });
        
        // Redireciona após 2 segundos
        setTimeout(() => {
          navigate('/cadastros/usuarios');
        }, 2000);
      } else {
        // Cria novo usuário
        await usuariosService.criar(dadosEnvio);

        // Mostra modal de sucesso
        setShowSuccessModal(true);

        // Limpa formulário e fecha modal após 3 segundos
        setTimeout(() => {
          setShowSuccessModal(false);
          setFormData({
            username: '',
            password: 'admin123',
            first_name: '',
            last_name: '',
            email: '',
            cpf: '',
            tipo: 'FUNCIONARIO',
            cargo: '',
            equipe: '',
            jornada_semanal: '40.00',
            trabalha_sabado: false,
            data_admissao: new Date().toISOString().split('T')[0],
          });
          setUsernameStatus({ checking: false, exists: null, message: '' });
          setCpfStatus({ checking: false, exists: null, message: '' });
          setEmailStatus({ checking: false, exists: null, message: '' });
        }, 3000);
      }
    } catch (error) {
      const errorMsg =
        error.response?.data?.username?.[0] ||
        error.response?.data?.cpf?.[0] ||
        error.response?.data?.matricula?.[0] ||
        error.response?.data?.detail ||
        `Erro ao ${isEditing ? 'atualizar' : 'cadastrar'} usuário`;

      setMessage({ type: 'error', text: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/cadastros');
  };

  return (
    <Layout title={isEditing ? "Editar Usuário" : "Cadastrar Usuário"}>
      {/* Modal de Sucesso */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center animate-fadeIn">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-12 h-12 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Usuário Cadastrado!
            </h3>
            <p className="text-gray-600 mb-4">
              O usuário foi criado com sucesso no sistema.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>Senha padrão:</strong> admin123
                <br />
                O usuário poderá alterá-la no primeiro acesso.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
          {/* Header com botão voltar */}
          <div className="flex items-center mb-6">
            <button
              onClick={handleCancel}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors mr-3"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-4">
              <User className="w-6 h-6 text-primary-700" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {isEditing ? 'Editar Usuário' : 'Novo Usuário'}
              </h2>
              <p className="text-sm text-gray-600">
                {isEditing 
                  ? 'Altere os dados necessários do usuário'
                  : 'Preencha os dados para cadastrar um novo usuário'
                }
              </p>
            </div>
          </div>

          {/* Mensagem de Feedback */}
          {message.text && (
            <div
              className={`mb-6 p-4 rounded-lg ${
                message.type === 'success'
                  ? 'bg-green-50 text-green-800 border border-green-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Formulário */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Tipo de Usuário */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Usuário <span className="text-red-500">*</span>
              </label>
              <select
                name="tipo"
                value={formData.tipo}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              >
                <option value="FUNCIONARIO">Funcionário</option>
                <option value="GESTOR">Gestor</option>
                <option value="ADMIN">Administrador</option>
              </select>
            </div>

            {/* Nome Completo */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sobrenome <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
            </div>

            {/* CPF */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                CPF (somente números) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="cpf"
                  value={formData.cpf}
                  onChange={handleChange}
                  maxLength="11"
                  pattern="[0-9]{11}"
                  placeholder="12345678901"
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    cpfStatus.exists === true
                      ? 'border-red-500 focus:ring-red-500'
                      : cpfStatus.exists === false
                      ? 'border-green-500 focus:ring-green-500'
                      : 'border-gray-300 focus:ring-primary-500'
                  }`}
                  required
                />
                {cpfStatus.checking && (
                  <div className="absolute right-3 top-3">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></div>
                  </div>
                )}
              </div>
              {cpfStatus.message && (
                <p
                  className={`text-xs mt-1 ${
                    cpfStatus.exists === true
                      ? 'text-red-600 font-medium'
                      : cpfStatus.exists === false
                      ? 'text-green-600 font-medium'
                      : 'text-gray-500'
                  }`}
                >
                  {cpfStatus.message}
                </p>
              )}
              {!cpfStatus.message && (
                <p className="text-xs text-gray-500 mt-1">A matrícula será gerada automaticamente</p>
              )}
            </div>

            {/* Username e Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Usuário (login) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="usuario.login"
                    pattern="[a-z0-9._-]+"
                    minLength="5"
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                      usernameStatus.exists === true
                        ? 'border-red-500 focus:ring-red-500'
                        : usernameStatus.exists === false
                        ? 'border-green-500 focus:ring-green-500'
                        : 'border-gray-300 focus:ring-primary-500'
                    }`}
                    required
                  />
                  {usernameStatus.checking && (
                    <div className="absolute right-3 top-3">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></div>
                    </div>
                  )}
                </div>
                {usernameStatus.message && (
                  <p
                    className={`text-xs mt-1 ${
                      usernameStatus.exists === true
                        ? 'text-red-600 font-medium'
                        : usernameStatus.exists === false
                        ? 'text-green-600 font-medium'
                        : 'text-gray-500'
                    }`}
                  >
                    {usernameStatus.message}
                  </p>
                )}
                {!usernameStatus.message && (
                  <p className="text-xs text-gray-500 mt-1">Mínimo 5 caracteres (letras minúsculas, números, ponto e hífen)</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  E-mail
                </label>
                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="usuario@empresa.com"
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                      emailStatus.exists === true
                        ? 'border-red-500 focus:ring-red-500'
                        : emailStatus.exists === false
                        ? 'border-green-500 focus:ring-green-500'
                        : 'border-gray-300 focus:ring-primary-500'
                    }`}
                  />
                  {emailStatus.checking && (
                    <div className="absolute right-3 top-3">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></div>
                    </div>
                  )}
                </div>
                {emailStatus.message && (
                  <p
                    className={`text-xs mt-1 ${
                      emailStatus.exists === true
                        ? 'text-red-600 font-medium'
                        : emailStatus.exists === false
                        ? 'text-green-600 font-medium'
                        : 'text-gray-500'
                    }`}
                  >
                    {emailStatus.message}
                  </p>
                )}
              </div>
            </div>

            {/* Cargo */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cargo
              </label>
              <select
                name="cargo"
                value={formData.cargo}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Selecione o cargo</option>
                {cargos.map((cargo) => (
                  <option key={cargo.id} value={cargo.id}>
                    {cargo.nome}
                  </option>
                ))}
              </select>
            </div>

            {/* Equipe e Data de Admissão */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Equipe
                </label>
                <select
                  name="equipe"
                  value={formData.equipe}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Sem equipe</option>
                  {equipes.map((equipe) => (
                    <option key={equipe.id} value={equipe.id}>
                      {equipe.nome}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Data de Admissão <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="data_admissao"
                  value={formData.data_admissao}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
            </div>

            {/* Jornada Semanal e Trabalha Sábado */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Jornada Semanal (horas)
                </label>
                <input
                  type="number"
                  name="jornada_semanal"
                  value={formData.jornada_semanal}
                  onChange={handleChange}
                  step="0.01"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Trabalha aos Sábados?
                </label>
                <div className="flex items-center space-x-6 h-10">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="trabalha_sabado"
                      value="false"
                      checked={formData.trabalha_sabado === false}
                      onChange={() => setFormData((prev) => ({ ...prev, trabalha_sabado: false }))}
                      className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Não</span>
                  </label>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="trabalha_sabado"
                      value="true"
                      checked={formData.trabalha_sabado === true}
                      onChange={() => setFormData((prev) => ({ ...prev, trabalha_sabado: true }))}
                      className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Sim (4h aos sábados)</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Senha Padrão Info - apenas para novo usuário */}
            {!isEditing && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Senha padrão:</strong> admin123
                  <br />O usuário poderá alterá-la no primeiro acesso.
                </p>
              </div>
            )}

            {/* Campo de senha para edição */}
            {isEditing && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nova Senha
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Deixe em branco para manter a senha atual"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Deixe em branco se não quiser alterar a senha
                </p>
              </div>
            )}

            {/* Botões */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <Save className="w-5 h-5 mr-2" />
                {loading 
                  ? (isEditing ? 'Atualizando...' : 'Cadastrando...') 
                  : (isEditing ? 'Atualizar Usuário' : 'Cadastrar Usuário')
                }
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center"
              >
                <X className="w-5 h-5 mr-2" />
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}

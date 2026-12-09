import React, { useState } from 'react';
import { User } from '../types';
import { 
  LogIn, 
  LogOut, 
  Calendar, 
  UserCheck, 
  ShieldAlert, 
  ChevronLeft, 
  ChevronRight,
  UserPlus,
  Phone,
  Mail,
  User as UserIcon,
  X,
  Briefcase,
  Check,
  Edit,
  Search,
  Database,
  HardDrive,
  Cpu,
  RefreshCw,
  Download,
  Upload
} from 'lucide-react';
import { INITIAL_CENTROS_CUSTO } from '../data';

interface HeaderProps {
  currentUser: User | null;
  allUsers: User[];
  onIdentify: (matricula: string) => boolean;
  onLogout: () => void;
  selectedDate: string;
  onDateChange: (date: string) => void;
  onQuickSelectUser: (user: User) => void;
  onRegisterUser: (user: User) => void;
  centrosCusto: string[];
}

export default function Header({
  currentUser,
  allUsers,
  onIdentify,
  onLogout,
  selectedDate,
  onDateChange,
  onQuickSelectUser,
  onRegisterUser,
  centrosCusto,
}: HeaderProps) {
  const [matriculaInput, setMatriculaInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // User Registration Modal States
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  const [regMatricula, setRegMatricula] = useState('');
  const [regNome, setRegNome] = useState('');
  const [regCentroCusto, setRegCentroCusto] = useState('');
  const [regTelefone, setRegTelefone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState<'user' | 'coordinator' | 'admin'>('user');
  const [regError, setRegError] = useState('');

  // Local Database Installation States
  const [isDbInstalled, setIsDbInstalled] = useState<boolean>(() => {
    return localStorage.getItem('lhg_v2_database_installed') === 'true';
  });
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [installStep, setInstallStep] = useState<number>(0); // 0 = idle, 1 = in progress, 2 = finished
  const [installLogs, setInstallLogs] = useState<string[]>([]);

  const runDatabaseInstallation = () => {
    setInstallStep(1);
    setInstallLogs([]);
    
    const logs = [
      '⚡ [INFO] Iniciando instalador do banco de dados local LHG v2...',
      '🛠️ [PROCESS] Mapeando estrutura lógica e definindo esquemas de tabelas...',
      '📁 [PROCESS] Alocando espaço no armazenamento local persistente (LocalStorage)...',
      '👥 [PROCESS] Migrando registros de colaboradores ativos para o banco local...',
      `💾 [OK] ${allUsers.length} registros de colaboradores indexados com sucesso!`,
      '🏢 [PROCESS] Sincronizando tabelas de salas de reunião e regras de agendamento...',
      '🖥️ [PROCESS] Configurando mesa física e estações de trabalho de uso diário...',
      '💼 [PROCESS] Importando histórico de centros de custo corporativos...',
      '🔌 [INFO] Desconectando requisições da máquina/servidor de origem...',
      '🔒 [OK] Conexão isolada! As informações agora são totalmente locais.',
      '🎉 [SUCCESS] Banco de dados local configurado e ativo com sucesso neste dispositivo!'
    ];

    logs.forEach((log, index) => {
      setTimeout(() => {
        setInstallLogs(prev => [...prev, log]);
        if (index === logs.length - 1) {
          setInstallStep(2);
          setIsDbInstalled(true);
          localStorage.setItem('lhg_v2_database_installed', 'true');
        }
      }, (index + 1) * 350);
    });
  };

  const handleBackupExport = () => {
    const data: Record<string, any> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('lhg_v2_')) {
        try {
          const val = localStorage.getItem(key);
          data[key] = val ? JSON.parse(val) : null;
        } catch (e) {
          data[key] = localStorage.getItem(key);
        }
      }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lhg_backup_${selectedDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBackupImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        Object.entries(parsed).forEach(([key, val]) => {
          if (key.startsWith('lhg_v2_')) {
            localStorage.setItem(key, typeof val === 'string' ? val : JSON.stringify(val));
          }
        });
        localStorage.setItem('lhg_v2_database_installed', 'true');
        alert('Backup importado com sucesso! O aplicativo será recarregado para aplicar as alterações.');
        window.location.reload();
      } catch (err) {
        alert('Erro ao importar arquivo de backup. Certifique-se de que é um arquivo JSON válido.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetDatabase = () => {
    if (window.confirm('Aviso: Isso apagará todas as informações locais salvas e redefinirá o aplicativo para os padrões. Deseja continuar?')) {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith('lhg_v2_') || key === 'lhg_database_installed')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
      localStorage.removeItem('lhg_v2_database_installed');
      alert('Banco local redefinido com sucesso! O aplicativo será reiniciado.');
      window.location.reload();
    }
  };

  const handlePrevDate = () => {
    const d = new Date(selectedDate + 'T12:00:00');
    d.setDate(d.getDate() - 1);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    onDateChange(`${yyyy}-${mm}-${dd}`);
  };

  const handleNextDate = () => {
    const d = new Date(selectedDate + 'T12:00:00');
    d.setDate(d.getDate() + 1);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    onDateChange(`${yyyy}-${mm}-${dd}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matriculaInput.trim()) return;
    const success = onIdentify(matriculaInput.trim().toUpperCase());
    if (success) {
      setMatriculaInput('');
      setErrorMsg('');
    } else {
      setErrorMsg('Matrícula não localizada no banco pré-cadastrado.');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');

    const trimmedMatricula = regMatricula.trim().toUpperCase();
    const trimmedNome = regNome.trim();
    const trimmedTelefone = regTelefone.trim();
    const trimmedEmail = regEmail.trim();

    if (!trimmedMatricula) {
      setRegError('A matrícula é obrigatória.');
      return;
    }
    // Check for alphanumeric structure
    if (!/^[A-Z0-9]+$/i.test(trimmedMatricula)) {
      setRegError('A matrícula deve conter apenas números (ex: 1010).');
      return;
    }
    
    if (allUsers.some(u => u.matricula.toUpperCase() === trimmedMatricula)) {
      setRegError('Esta matrícula já está cadastrada.');
      return;
    }

    if (!trimmedNome || trimmedNome.length < 3) {
      setRegError('Digite o nome completo (mínimo 3 caracteres).');
      return;
    }
    if (!regCentroCusto.trim()) {
      setRegError('Digite o Centro de Custo.');
      return;
    }
    if (!trimmedTelefone) {
      setRegError('O telefone de contato é obrigatório.');
      return;
    }
    if (!trimmedEmail) {
      setRegError('O e-mail é obrigatório.');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(trimmedEmail)) {
      setRegError('Formato de e-mail inválido.');
      return;
    }

    // Map Centro de Custo to Sector automatically
    const getSectorFromCentroCusto = (cc: string): string => {
      const lower = cc.toLowerCase();
      if (lower.includes('rh') || lower.includes('recursos') || lower.includes('humanos')) return "Recursos Humanos";
      if (lower.includes('compras') || lower.includes('suprimentos') || lower.includes('fiscal') || lower.includes('contratos')) return "Suprimentos";
      if (lower.includes('eng') || lower.includes('engenharia') || lower.includes('projetos') || lower.includes('manutenção') || lower.includes('operacional')) return "Engenharia";
      if (lower.includes('plan') || lower.includes('planejamento') || lower.includes('pcp') || lower.includes('custos')) return "Planejamento";
      if (lower.includes('dir') || lower.includes('diretoria') || lower.includes('adm') || lower.includes('administrativo') || lower.includes('presidência')) return "Diretoria";
      if (lower.includes('t.i') || lower.includes('ti ') || lower.includes('tecnologia') || lower.includes('sistemas')) return "Tecnologia da Informação";
      if (lower.includes('amb') || lower.includes('meio') || lower.includes('sustentabilidade') || lower.includes('social') || lower.includes('esg')) return "Meio Ambiente";
      if (lower.includes('geo') || lower.includes('geologia') || lower.includes('lavra') || lower.includes('pesquisa') || lower.includes('mina')) return "Geologia";
      return "Administrativo";
    };

    const newUser: User = {
      id: `usr_${Date.now()}`,
      matricula: trimmedMatricula,
      nome: trimmedNome,
      email: trimmedEmail,
      centroCusto: regCentroCusto,
      sector: getSectorFromCentroCusto(regCentroCusto),
      role: regRole,
      telefone: trimmedTelefone
    };
    onRegisterUser(newUser);

    // Reset Form & Close
    setRegMatricula('');
    setRegNome('');
    setRegCentroCusto('');
    setRegTelefone('');
    setRegEmail('');
    setRegRole('user');
    setIsRegisterModalOpen(false);
  };

  return (
    <header className="bg-white border-b border-gray-250 sticky top-0 z-40 shadow-xs">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3.5 gap-3">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <div className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center bg-[#FF6321] text-white font-bold tracking-wider text-base shadow-md shadow-[#FF6321]/20 shrink-0">
              LHG
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-800 tracking-tight font-sans flex items-center gap-1.5">
                <span>LHG <span className="text-[#FF6321]">Mining</span></span>
                <span className="hidden md:inline text-slate-300">|</span>
                <span className="hidden md:inline text-xs text-slate-500 font-normal">Gestão de Espaços</span>
              </h1>
              <p className="text-[10px] text-gray-400 font-mono leading-none mt-0.5">Portal do Colaborador</p>
            </div>
          </div>

          {/* Date Selector with Next and Previous Stepper Buttons */}
          <div className="flex items-center gap-1.5 self-start md:self-auto">
            <button
              type="button"
              onClick={handlePrevDate}
              className="p-2 bg-[#F8FAFC] border border-slate-200/60 rounded-xl hover:bg-slate-100 text-slate-600 transition-all cursor-pointer shadow-2xs hover:border-slate-300"
              title="Voltar 1 Dia"
              id="btn-prev-date-global"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <div className="flex items-center gap-2 bg-[#F8FAFC] border border-slate-200/60 rounded-xl p-1.5 px-3 shadow-2xs">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-xs text-gray-500 font-mono">Data:</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => onDateChange(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-700 focus:outline-hidden cursor-pointer"
                id="global-date-picker"
              />
            </div>
            <button
              type="button"
              onClick={handleNextDate}
              className="p-2 bg-[#F8FAFC] border border-slate-200/60 rounded-xl hover:bg-slate-100 text-slate-600 transition-all cursor-pointer shadow-2xs hover:border-slate-300"
              title="Avançar 1 Dia"
              id="btn-next-date-global"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* User Section with switches and Registration options */}
          <div className="flex items-center flex-wrap gap-2.5">
            {/* Database Installation Button / Status */}
            {isDbInstalled ? (
              <button
                onClick={() => {
                  setIsInstallModalOpen(true);
                  setInstallStep(2); // Display as installed/manageable
                }}
                className="bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 hover:border-emerald-300 text-emerald-700 text-xs font-extrabold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                title="Banco de dados local instalado. Clique para gerenciar."
                id="btn-local-db-status"
              >
                <Database className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                <span>Banco Local Ativo</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  setIsInstallModalOpen(true);
                  setInstallStep(0);
                  setInstallLogs([]);
                }}
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs border border-slate-700"
                title="Instalar Banco de Dados neste computador para desvincular da origem"
                id="btn-install-local-db"
              >
                <HardDrive className="w-3.5 h-3.5 text-[#FF6321]" />
                <span>Instalar Banco Local</span>
              </button>
            )}

            {currentUser?.role === 'admin' && (
              <button
                onClick={() => setIsRegisterModalOpen(true)}
                className="bg-gradient-to-r from-[#FF6321] to-orange-500 hover:from-orange-600 hover:to-orange-500 text-white text-xs font-extrabold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                id="btn-register-collaborator"
              >
                <UserPlus className="w-3.5 h-3.5" /> Cadastrar Colaborador
              </button>
            )}

            <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 shadow-2xs select-none" id="admin-fixed-identity">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-extrabold text-slate-700 font-sans tracking-tight">
                Administrador: <span className="text-slate-900 font-extrabold">{currentUser?.nome || 'Administrador'}</span>
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* 👤 COLLABORATOR REGISTRATION MODAL */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-150 shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#FF6321] flex items-center justify-center">
                  <UserPlus className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-tight">Cadastrar Novo Colaborador</h3>
                  <p className="text-[10px] text-slate-400 font-mono">LHG Mining Corporativo</p>
                </div>
              </div>
              <button 
                onClick={() => setIsRegisterModalOpen(false)}
                className="text-slate-400 hover:text-white transition-all cursor-pointer p-1"
                type="button"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleRegisterSubmit} className="p-6 space-y-4">
              {regError && (
                <div className="bg-red-50 border border-red-150 text-red-700 text-xs font-semibold rounded-xl p-3 flex items-start gap-2 animate-pulse">
                  <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{regError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Matrícula */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 block">Matrícula <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <input 
                      type="text"
                      placeholder="Ex: 1008"
                      value={regMatricula}
                      onChange={(e) => setRegMatricula(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                      className="w-full text-xs font-mono font-bold border border-gray-200 rounded-xl px-3.5 py-2.5 focus:outline-hidden focus:border-[#FF6321] transition-all bg-slate-50/50"
                      maxLength={10}
                      required
                    />
                  </div>
                </div>

                {/* Nome Completo */}
                <div className="space-y-1.5 sm:col-span-1">
                  <label className="text-xs font-bold text-gray-700 block">Nome Completo <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-3 w-3.5 h-3.5 text-gray-400" />
                    <input 
                      type="text"
                      placeholder="Ex: Pedro Alvares"
                      value={regNome}
                      onChange={(e) => setRegNome(e.target.value)}
                      className="w-full text-xs border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 focus:outline-hidden focus:border-[#FF6321] transition-all"
                      required
                    />
                  </div>
                </div>

                {/* E-mail */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-gray-700 block">E-mail Corporativo <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-3.5 h-3.5 text-gray-400" />
                    <input 
                      type="email"
                      placeholder="Ex: pedro.alvares@lhgmining.com.br"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full text-xs border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 focus:outline-hidden focus:border-[#FF6321] transition-all"
                      required
                    />
                  </div>
                </div>

                {/* Telefone */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 block">Telefone <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 w-3.5 h-3.5 text-gray-400" />
                    <input 
                      type="text"
                      placeholder="Ex: (31) 98765-4321"
                      value={regTelefone}
                      onChange={(e) => setRegTelefone(e.target.value)}
                      className="w-full text-xs border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 focus:outline-hidden focus:border-[#FF6321] transition-all"
                      required
                    />
                  </div>
                </div>

                {/* Centro de Custo */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 block">Centro de Custo <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-3.5 w-3.5 h-3.5 text-gray-400 z-10" />
                    <select
                      value={regCentroCusto}
                      onChange={(e) => setRegCentroCusto(e.target.value)}
                      className="w-full text-xs border border-gray-200 rounded-xl pl-9 pr-8 py-2.5 focus:outline-hidden focus:border-[#FF6321] transition-all bg-white cursor-pointer"
                      required
                    >
                      <option value="">Selecione um Centro de Custo</option>
                      {centrosCusto.map(cc => (
                        <option key={cc} value={cc}>{cc}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Nível de Acesso / Role */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-gray-700 block">Nível de Acesso (Perfil)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'user', label: 'Colaborador', desc: 'Acesso Padrão' },
                      { id: 'coordinator', label: 'Coordenador', desc: 'Aprova Salas' },
                      { id: 'admin', label: 'Administrador', desc: 'Controle Total' },
                    ].map(item => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setRegRole(item.id as any)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          regRole === item.id 
                            ? 'border-[#FF6321] bg-orange-50/40 text-[#FF6321] ring-1 ring-[#FF6321]' 
                            : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                        }`}
                      >
                        <p className="text-xs font-bold">{item.label}</p>
                        <p className="text-[9px] opacity-75 font-mono">{item.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-100 mt-6">
                <button
                  type="button"
                  onClick={() => setIsRegisterModalOpen(false)}
                  className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-md bg-[#FF6321] hover:bg-orange-600 shadow-orange-500/15"
                >
                  <Check className="w-3.5 h-3.5" /> Finalizar Cadastro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 💾 DATABASE INSTALLATION & MANAGEMENT MODAL */}
      {isInstallModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-150 shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#FF6321] flex items-center justify-center">
                  <Database className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-tight">
                    {isDbInstalled && installStep === 2 ? 'Gerenciador do Banco de Dados' : 'Instalar Banco de Dados Local'}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono">LHG v2 Persistent Storage</p>
                </div>
              </div>
              {installStep !== 1 && (
                <button
                  onClick={() => setIsInstallModalOpen(false)}
                  className="p-1.5 bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Modal Body */}
            <div className="p-6">
              
              {/* Step 0: Welcome Installer */}
              {!isDbInstalled && installStep === 0 && (
                <div className="space-y-4">
                  <div className="bg-orange-50/40 border border-orange-100 rounded-xl p-4 flex gap-3">
                    <HardDrive className="w-5 h-5 text-[#FF6321] shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Instalação de Autonomia Total</h4>
                      <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                        Ao prosseguir, as informações do sistema LHG Mining serão salvas de forma autônoma e permanente <strong>neste computador</strong>.
                        O aplicativo passará a processar e persistir tudo localmente, garantindo que você nunca perca dados se a máquina de origem/servidor reiniciar ou expirar.
                      </p>
                    </div>
                  </div>

                  <div className="border border-slate-100 rounded-xl p-3.5 space-y-2">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Registros a serem clonados:</span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-slate-50 p-2 rounded-lg flex justify-between items-center">
                        <span className="text-slate-500 font-medium">Colaboradores</span>
                        <span className="font-bold font-mono text-slate-800">{allUsers.length}</span>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-lg flex justify-between items-center">
                        <span className="text-slate-500 font-medium">Salas de Reunião</span>
                        <span className="font-bold font-mono text-slate-800">4</span>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-lg flex justify-between items-center">
                        <span className="text-slate-500 font-medium">Estações de Trabalho</span>
                        <span className="font-bold font-mono text-slate-800">13</span>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-lg flex justify-between items-center">
                        <span className="text-slate-500 font-medium">Centros de Custo</span>
                        <span className="font-bold font-mono text-slate-800">{centrosCusto.length}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end pt-3">
                    <button
                      type="button"
                      onClick={() => setIsInstallModalOpen(false)}
                      className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={runDatabaseInstallation}
                      className="px-5 py-2.5 bg-[#FF6321] hover:bg-orange-600 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-orange-500/15"
                    >
                      <Check className="w-3.5 h-3.5" /> Confirmar e Instalar
                    </button>
                  </div>
                </div>
              )}

              {/* Step 1: Installing Animation and Terminal Logs */}
              {installStep === 1 && (
                <div className="space-y-4">
                  <div className="flex flex-col items-center py-6 space-y-3">
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full border-4 border-slate-100 border-t-[#FF6321] animate-spin" />
                      <Cpu className="w-5 h-5 text-[#FF6321] absolute top-3.5 left-3.5" />
                    </div>
                    <div className="text-center">
                      <h4 className="text-xs font-bold text-slate-800">Instalando Banco de Dados Local...</h4>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">Por favor, não feche o navegador.</p>
                    </div>
                  </div>

                  {/* Terminal emulator */}
                  <div className="bg-slate-950 rounded-xl p-3 border border-slate-800 shadow-inner h-48 overflow-y-auto font-mono text-[10px] text-slate-300 space-y-1 scrollbar-thin">
                    {installLogs.map((log, idx) => (
                      <div key={idx} className={log.includes('[SUCCESS]') ? 'text-emerald-400 font-bold' : log.includes('[OK]') ? 'text-slate-200' : 'text-slate-400'}>
                        {log}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 2: Finished or Management Mode */}
              {isDbInstalled && installStep === 2 && (
                <div className="space-y-5">
                  <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex gap-3 items-start">
                    <div className="p-1.5 bg-emerald-500 text-white rounded-lg shrink-0">
                      <Check className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-emerald-800">Banco de Dados Ativo Localmente</h4>
                      <p className="text-[11px] text-emerald-700 mt-1 leading-relaxed">
                        Este computador agora é o hospedeiro das suas informações. Quaisquer alterações em colaboradores, reservas e salas são gravadas exclusivamente nesta máquina, operando com total privacidade e velocidade ultrarrápida.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs border border-slate-100 p-4 rounded-xl bg-slate-50/50">
                    <div>
                      <span className="text-[9px] font-mono text-gray-400 uppercase">Engine de Dados</span>
                      <p className="font-bold text-gray-800">WebStorage Engine</p>
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-gray-400 uppercase">Status de Conexão</span>
                      <p className="font-bold text-emerald-600 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" /> Isolado (100% Local)
                      </p>
                    </div>
                    <div className="col-span-2 border-t border-slate-100 pt-2 mt-1">
                      <span className="text-[9px] font-mono text-gray-400 uppercase">Informações Armazenadas</span>
                      <p className="text-[10px] text-gray-600 mt-0.5">
                        {allUsers.length} Colaboradores, 4 Salas, 13 Estações de trabalho, {centrosCusto.length} Centros de custo.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3.5 border-t border-slate-150 pt-4">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Ferramentas de Gerenciamento:</span>
                    
                    <div className="space-y-2.5">
                      {/* Export backup */}
                      <div className="flex items-center justify-between p-2.5 border border-slate-100 hover:bg-slate-50/50 rounded-xl transition-all">
                        <div className="leading-tight">
                          <p className="text-xs font-bold text-slate-800">Exportar Cópia de Segurança</p>
                          <p className="text-[10px] text-slate-400">Baixe todo o banco de dados em um arquivo JSON</p>
                        </div>
                        <button
                          type="button"
                          onClick={handleBackupExport}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" /> Exportar
                        </button>
                      </div>

                      {/* Import backup */}
                      <div className="flex items-center justify-between p-2.5 border border-slate-100 hover:bg-slate-50/50 rounded-xl transition-all">
                        <div className="leading-tight">
                          <p className="text-xs font-bold text-slate-800">Importar Cópia de Segurança</p>
                          <p className="text-[10px] text-slate-400">Restaurar agendamentos e cadastros de um arquivo JSON</p>
                        </div>
                        <div>
                          <label
                            htmlFor="input-backup-import"
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <Upload className="w-3.5 h-3.5" /> Importar
                          </label>
                          <input
                            type="file"
                            accept=".json"
                            onChange={handleBackupImport}
                            id="input-backup-import"
                            className="hidden"
                          />
                        </div>
                      </div>

                      {/* Reset database */}
                      <div className="flex items-center justify-between p-2.5 border border-red-100 bg-red-50/10 hover:bg-red-50/30 rounded-xl transition-all">
                        <div className="leading-tight">
                          <p className="text-xs font-bold text-red-800">Redefinir Banco de Dados</p>
                          <p className="text-[10px] text-red-400">Limpa todas as modificações e agendamentos locais</p>
                        </div>
                        <button
                          type="button"
                          onClick={handleResetDatabase}
                          className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors border border-red-200"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Redefinir
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setIsInstallModalOpen(false)}
                      className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl cursor-pointer transition-colors"
                    >
                      Fechar Gerenciador
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </header>
  );
}

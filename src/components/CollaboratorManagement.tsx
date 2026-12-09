import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  X, 
  Check, 
  Mail, 
  Phone, 
  Briefcase, 
  Shield, 
  AlertCircle,
  UserPlus,
  RefreshCw
} from 'lucide-react';
import { User } from '../types';

interface CollaboratorManagementProps {
  allUsers: User[];
  centrosCusto: string[];
  currentUser: User | null;
  onRegisterUser: (newUser: User) => void;
  onUpdateUser: (updatedUser: User) => void;
  onDeleteUser: (userId: string) => void;
}

export default function CollaboratorManagement({
  allUsers,
  centrosCusto,
  currentUser,
  onRegisterUser,
  onUpdateUser,
  onDeleteUser
}: CollaboratorManagementProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [ccFilter, setCcFilter] = useState<string>('all');
  
  // Modal states for Add/Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  
  // Form fields
  const [formMatricula, setFormMatricula] = useState('');
  const [formNome, setFormNome] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formTelefone, setFormTelefone] = useState('');
  const [formCentroCusto, setFormCentroCusto] = useState('');
  const [formRole, setFormRole] = useState<'user' | 'coordinator' | 'admin'>('user');
  const [formError, setFormError] = useState('');

  // Handle open modal for creating
  const handleOpenCreate = () => {
    setModalMode('create');
    setEditingUser(null);
    setFormMatricula('');
    setFormNome('');
    setFormEmail('');
    setFormTelefone('');
    setFormCentroCusto('');
    setFormRole('user');
    setFormError('');
    setIsModalOpen(true);
  };

  // Handle open modal for editing
  const handleOpenEdit = (user: User) => {
    setModalMode('edit');
    setEditingUser(user);
    setFormMatricula(user.matricula);
    setFormNome(user.nome);
    setFormEmail(user.email);
    setFormTelefone(user.telefone || '');
    setFormCentroCusto(user.centroCusto);
    setFormRole(user.role);
    setFormError('');
    setIsModalOpen(true);
  };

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

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const trimmedMatricula = formMatricula.trim().toUpperCase();
    const trimmedNome = formNome.trim();
    const trimmedEmail = formEmail.trim();
    const trimmedTelefone = formTelefone.trim();

    if (!trimmedMatricula || !trimmedNome || !trimmedEmail || !formCentroCusto) {
      setFormError('Por favor, preencha todos os campos obrigatórios (*).');
      return;
    }

    if (!/^\d+$/i.test(trimmedMatricula) && !/^LHG\d+$/i.test(trimmedMatricula)) {
      setFormError('A matrícula deve conter apenas números.');
      return;
    }

    // Check unique matricula
    const matriculaExists = allUsers.some(
      u => u.matricula.toUpperCase() === trimmedMatricula && u.id !== editingUser?.id
    );
    if (matriculaExists) {
      setFormError('Esta matrícula já está cadastrada por outro colaborador.');
      return;
    }

    if (trimmedNome.length < 3) {
      setFormError('O nome deve conter pelo menos 3 caracteres.');
      return;
    }

    if (modalMode === 'create') {
      const newUser: User = {
        id: `usr_${Date.now()}`,
        matricula: trimmedMatricula,
        nome: trimmedNome,
        email: trimmedEmail,
        centroCusto: formCentroCusto,
        sector: getSectorFromCentroCusto(formCentroCusto),
        role: formRole,
        telefone: trimmedTelefone || undefined
      };
      onRegisterUser(newUser);
    } else if (modalMode === 'edit' && editingUser) {
      const updatedUser: User = {
        ...editingUser,
        matricula: trimmedMatricula,
        nome: trimmedNome,
        email: trimmedEmail,
        centroCusto: formCentroCusto,
        sector: getSectorFromCentroCusto(formCentroCusto),
        role: formRole,
        telefone: trimmedTelefone || undefined
      };
      onUpdateUser(updatedUser);
    }

    setIsModalOpen(false);
  };

  const handleDeleteClick = (user: User) => {
    if (currentUser && currentUser.id === user.id) {
      alert('Você não pode excluir o seu próprio usuário logado no momento.');
      return;
    }

    const confirmMsg = `Tem certeza que deseja excluir permanentemente o colaborador "${user.nome}" (${user.matricula})?\n\nEsta ação removerá seu acesso e ele não aparecerá em novas buscas de agendamentos.`;
    if (window.confirm(confirmMsg)) {
      onDeleteUser(user.id);
    }
  };

  // Filter list and sort alphabetically by name
  const filteredUsers = allUsers.filter(user => {
    const matchesSearch = 
      user.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.matricula.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.centroCusto.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.sector.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesCC = ccFilter === 'all' || user.centroCusto === ccFilter;

    return matchesSearch && matchesRole && matchesCC;
  }).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' }));

  // Role translation helper
  const getRoleLabel = (role: 'user' | 'coordinator' | 'admin') => {
    switch (role) {
      case 'admin': return { label: 'Administrador', bg: 'bg-rose-50 text-rose-700 border-rose-100' };
      case 'coordinator': return { label: 'Coordenador', bg: 'bg-amber-50 text-amber-700 border-amber-100' };
      default: return { label: 'Colaborador', bg: 'bg-blue-50 text-blue-700 border-blue-100' };
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-150 shadow-2xs overflow-hidden">
      {/* Header section */}
      <div className="p-6 border-b border-gray-100 bg-linear-to-r from-gray-50 to-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-[#FF6321]/10 text-[#FF6321] rounded-lg">
              <Users className="w-4 h-4" />
            </span>
            <h2 className="text-sm font-extrabold tracking-tight text-gray-900 uppercase">
              Gerenciamento de Colaboradores
            </h2>
          </div>
          <p className="text-xs text-gray-500 font-mono mt-1">
            Lista completa de colaboradores corporativos, alteração de dados e controle de acesso
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="self-start sm:self-center px-4 py-2 bg-[#FF6321] hover:bg-[#e04f14] text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Novo Colaborador
        </button>
      </div>

      {/* Filter Options */}
      <div className="p-4 bg-gray-50/50 border-b border-gray-100 space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Search bar */}
          <div className="relative w-full md:flex-1">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nome, matrícula, e-mail ou setor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-gray-250 rounded-xl pl-9 pr-4 py-1.5 text-xs focus:ring-2 focus:ring-[#FF6321]/10 focus:border-[#FF6321] outline-hidden font-medium"
            />
          </div>

          {/* Role filter */}
          <div className="w-full md:w-48 shrink-0">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full bg-white border border-gray-250 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-[#FF6321]/10 focus:border-[#FF6321] outline-hidden font-medium"
            >
              <option value="all">Todos os Perfis</option>
              <option value="user">Colaboradores</option>
              <option value="coordinator">Coordenadores</option>
              <option value="admin">Administradores</option>
            </select>
          </div>

          {/* Cost Center filter */}
          <div className="w-full md:w-64 shrink-0">
            <select
              value={ccFilter}
              onChange={(e) => setCcFilter(e.target.value)}
              className="w-full bg-white border border-gray-250 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-[#FF6321]/10 focus:border-[#FF6321] outline-hidden font-medium truncate"
            >
              <option value="all">Todos os C. Custos</option>
              {centrosCusto.map(cc => (
                <option key={cc} value={cc} className="truncate">{cc}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Stats Row */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-[10px] text-slate-500 font-mono">
          <span>Total cadastrados: <strong className="text-slate-700">{allUsers.length}</strong></span>
          <span>Filtrados: <strong className="text-slate-700">{filteredUsers.length}</strong></span>
          <span>Colaboradores: <strong className="text-slate-700">{allUsers.filter(u => u.role === 'user').length}</strong></span>
          <span>Coordenadores: <strong className="text-slate-700">{allUsers.filter(u => u.role === 'coordinator').length}</strong></span>
          <span>Administradores: <strong className="text-slate-700">{allUsers.filter(u => u.role === 'admin').length}</strong></span>
        </div>
      </div>

      {/* Collaborator Grid / Table */}
      <div className="overflow-x-auto">
        {filteredUsers.length > 0 ? (
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="bg-slate-50/70 border-b border-gray-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider font-mono">
                <th className="py-3 px-4">Nome / Matrícula</th>
                <th className="py-3 px-4">E-mail</th>
                <th className="py-3 px-4">Telefone</th>
                <th className="py-3 px-4">Centro de Custo / Setor</th>
                <th className="py-3 px-4">Perfil</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredUsers.map((user) => {
                const roleStyle = getRoleLabel(user.role);
                const isSelf = currentUser?.id === user.id;

                return (
                  <tr 
                    key={user.id} 
                    className={`text-xs hover:bg-slate-50/50 transition-colors ${
                      isSelf ? 'bg-orange-50/10' : ''
                    }`}
                  >
                    {/* Nome / Matrícula */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200/50 flex items-center justify-center font-bold text-slate-700 shrink-0">
                          {user.nome.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 flex items-center gap-1.5">
                            {user.nome}
                            {isSelf && (
                              <span className="text-[9px] font-mono bg-orange-100 text-[#FF6321] px-1.5 py-0.2 rounded-md font-bold uppercase">Você</span>
                            )}
                          </p>
                          <p className="text-[10px] text-gray-400 font-mono uppercase mt-0.5">{user.matricula}</p>
                        </div>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="py-3.5 px-4 text-slate-600 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[200px]">{user.email}</span>
                      </div>
                    </td>

                    {/* Telefone */}
                    <td className="py-3.5 px-4 text-slate-500 font-mono">
                      {user.telefone ? (
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{user.telefone}</span>
                        </div>
                      ) : (
                        <span className="text-gray-300 italic">Não informado</span>
                      )}
                    </td>

                    {/* CC / Setor */}
                    <td className="py-3.5 px-4">
                      <div className="max-w-[250px]">
                        <p className="text-gray-700 font-medium truncate" title={user.centroCusto}>{user.centroCusto}</p>
                        <p className="text-[10px] text-[#FF6321] font-bold uppercase tracking-wide mt-0.5 font-mono">{user.sector}</p>
                      </div>
                    </td>

                    {/* Perfil */}
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${roleStyle.bg}`}>
                        {roleStyle.label}
                      </span>
                    </td>

                    {/* Ações */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(user)}
                          title="Editar Colaborador"
                          className="p-1.5 hover:bg-slate-100 text-slate-600 hover:text-slate-950 rounded-lg transition-all cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        
                        <button
                          onClick={() => handleDeleteClick(user)}
                          title="Excluir Colaborador"
                          disabled={isSelf}
                          className={`p-1.5 rounded-lg transition-all ${
                            isSelf
                              ? 'text-slate-200 cursor-not-allowed'
                              : 'hover:bg-red-50 text-slate-400 hover:text-red-600 cursor-pointer'
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="py-12 px-6 text-center text-slate-400">
            <Users className="w-10 h-10 text-slate-200 mx-auto mb-3" />
            <p className="text-xs font-semibold text-slate-500">Nenhum colaborador corresponde aos filtros de busca.</p>
            <p className="text-[10px] text-slate-400 mt-1">Experimente limpar os filtros ou refinar o termo digitado.</p>
          </div>
        )}
      </div>

      {/* Inline Registration / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-800 rounded-xl text-[#FF6321]">
                  <Users className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-tight">
                    {modalMode === 'create' ? 'Cadastrar Novo Colaborador' : 'Editar Colaborador'}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono uppercase">LHG Mining Corporativo</p>
                </div>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 overflow-y-auto">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <p className="font-medium">{formError}</p>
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
                      value={formMatricula}
                      onChange={(e) => setFormMatricula(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                      className="w-full text-xs font-mono font-bold border border-gray-200 rounded-xl px-3.5 py-2.5 focus:outline-hidden focus:border-[#FF6321] transition-all bg-slate-50/50"
                      maxLength={10}
                      required
                    />
                  </div>
                </div>

                {/* Nome Completo */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 block">Nome Completo <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Users className="absolute left-3 top-3 w-3.5 h-3.5 text-gray-400" />
                    <input 
                      type="text"
                      placeholder="Ex: Pedro Alvares"
                      value={formNome}
                      onChange={(e) => setFormNome(e.target.value)}
                      className="w-full text-xs border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 focus:outline-hidden focus:border-[#FF6321] transition-all bg-white"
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
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      className="w-full text-xs border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 focus:outline-hidden focus:border-[#FF6321] transition-all bg-white"
                      required
                    />
                  </div>
                </div>

                {/* Telefone */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 block">Telefone</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 w-3.5 h-3.5 text-gray-400" />
                    <input 
                      type="text"
                      placeholder="Ex: (31) 98765-4321"
                      value={formTelefone}
                      onChange={(e) => setFormTelefone(e.target.value)}
                      className="w-full text-xs border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 focus:outline-hidden focus:border-[#FF6321] transition-all bg-white"
                    />
                  </div>
                </div>

                {/* Centro de Custo */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 block">Centro de Custo <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-3.5 w-3.5 h-3.5 text-gray-400 z-10" />
                    <select
                      value={formCentroCusto}
                      onChange={(e) => setFormCentroCusto(e.target.value)}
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
                        onClick={() => setFormRole(item.id as any)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          formRole === item.id 
                            ? 'border-[#FF6321] bg-orange-50/40 text-[#FF6321] ring-1 ring-[#FF6321]' 
                            : 'border-gray-200 hover:bg-gray-50 text-gray-700 font-normal'
                        }`}
                      >
                        <p className="text-xs font-bold">{item.label}</p>
                        <p className="text-[9px] opacity-75 font-mono font-normal">{item.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-100 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 border border-gray-200 hover:bg-slate-50 text-gray-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#FF6321] hover:bg-orange-600 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-orange-500/15"
                >
                  <Check className="w-3.5 h-3.5" /> 
                  {modalMode === 'create' ? 'Finalizar Cadastro' : 'Salvar Alterações'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
}

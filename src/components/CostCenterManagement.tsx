import React, { useState } from 'react';
import { Briefcase, Plus, Edit2, Trash2, Search, Users, AlertTriangle, X, Check, RotateCcw } from 'lucide-react';
import { User, Booking, DeskBooking } from '../types';

interface CostCenterManagementProps {
  centrosCusto: string[];
  allUsers: User[];
  bookings?: Booking[];
  deskBookings?: DeskBooking[];
  onAddCentroCusto: (newCC: string) => void;
  onUpdateCentroCusto: (oldCC: string, newCC: string) => void;
  onDeleteCentroCusto: (cc: string) => void;
  onClearAllCentrosCusto?: () => void;
  onResetCentrosCusto?: () => void;
}

export default function CostCenterManagement({
  centrosCusto,
  allUsers,
  bookings = [],
  deskBookings = [],
  onAddCentroCusto,
  onUpdateCentroCusto,
  onDeleteCentroCusto,
  onClearAllCentrosCusto,
  onResetCentrosCusto
}: CostCenterManagementProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingCC, setEditingCC] = useState('');
  const [ccInput, setCcInput] = useState('');
  const [ccError, setCcError] = useState('');

  // Count users per cost center
  const getCCUserCount = (cc: string) => {
    return allUsers.filter(u => u.centroCusto === cc).length;
  };

  // Count bookings per cost center
  const getCCBookingCount = (cc: string) => {
    const bCount = bookings.filter(b => b.userCentroCusto === cc && b.status !== 'rejected').length;
    const dbCount = deskBookings.filter(db => db.userCentroCusto === cc && db.status === 'confirmed').length;
    return bCount + dbCount;
  };

  // Filter cost centers based on search
  const filteredCCs = centrosCusto.filter(cc =>
    cc.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenCreate = () => {
    setModalMode('create');
    setCcInput('');
    setCcError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cc: string) => {
    setModalMode('edit');
    setEditingCC(cc);
    setCcInput(cc);
    setCcError('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedInput = ccInput.trim();

    if (!trimmedInput) {
      setCcError('O nome do Centro de Custo não pode ser vazio.');
      return;
    }

    // Validation for duplicate (case insensitive)
    const exists = centrosCusto.some(cc => 
      cc.toLowerCase() === trimmedInput.toLowerCase() && 
      (modalMode === 'create' || cc.toLowerCase() !== editingCC.toLowerCase())
    );

    if (exists) {
      setCcError('Este Centro de Custo já está cadastrado.');
      return;
    }

    if (modalMode === 'create') {
      onAddCentroCusto(trimmedInput);
    } else {
      onUpdateCentroCusto(editingCC, trimmedInput);
    }

    setIsModalOpen(false);
    setCcInput('');
    setCcError('');
  };

  const handleDelete = (cc: string) => {
    const userCount = getCCUserCount(cc);
    const bookingCount = getCCBookingCount(cc);
    
    let warningMessage = '';
    
    if (userCount > 0 && bookingCount > 0) {
      warningMessage = `Atenção: Existem ${userCount} colaboradores associados e ${bookingCount} agendamentos ativos vinculados a este Centro de Custo.\n\nSe você excluí-lo, esses colaboradores e agendamentos ficarão sem Centro de Custo de referência (ficarão em branco/desassociados).\n\nDeseja mesmo continuar com a exclusão definitiva do Centro de Custo "${cc}"?`;
    } else if (userCount > 0) {
      warningMessage = `Atenção: Existem ${userCount} colaboradores associados a este Centro de Custo.\n\nSe você excluí-lo, esses colaboradores ficarão sem Centro de Custo de referência.\n\nDeseja mesmo continuar com a exclusão definitiva do Centro de Custo "${cc}"?`;
    } else if (bookingCount > 0) {
      warningMessage = `Atenção: Existem ${bookingCount} agendamentos ativos vinculados a este Centro de Custo.\n\nSe você excluí-lo, os agendamentos ficarão sem Centro de Custo de referência.\n\nDeseja mesmo continuar com a exclusão definitiva do Centro de Custo "${cc}"?`;
    } else {
      warningMessage = `Deseja realmente excluir o Centro de Custo "${cc}"?`;
    }

    if (window.confirm(warningMessage)) {
      onDeleteCentroCusto(cc);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-150 shadow-2xs overflow-hidden">
      {/* Upper header block */}
      <div className="p-6 border-b border-gray-100 bg-linear-to-r from-gray-50 to-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-[#FF6321]/10 text-[#FF6321] rounded-lg">
              <Briefcase className="w-4 h-4" />
            </span>
            <h2 className="text-sm font-extrabold tracking-tight text-gray-900 uppercase">
              Gerenciamento de Centros de Custo
            </h2>
          </div>
          <p className="text-xs text-gray-500 font-mono mt-1">
            Cadastro auxiliar de departamentos, setores e contas de custo da LHG Mining
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="self-start sm:self-center px-4 py-2 bg-[#FF6321] hover:bg-[#e04f14] text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Novo Centro de Custo
        </button>
      </div>

      {/* Filter and stats row */}
      <div className="p-4 bg-gray-50/50 border-b border-gray-100 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por código ou descrição..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-gray-250 rounded-xl pl-9 pr-4 py-1.5 text-xs focus:ring-2 focus:ring-[#FF6321]/10 focus:border-[#FF6321] outline-hidden font-medium"
            />
          </div>
          {onClearAllCentrosCusto && (
            <button
              onClick={() => {
                if (window.confirm("Atenção: deseja realmente limpar todos os registros de centro de custo? Isso desassociará o centro de custo de todos os colaboradores.")) {
                  onClearAllCentrosCusto();
                }
              }}
              className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200/60 text-[10px] font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer"
              title="Limpar todos os centros de custo"
            >
              <Trash2 className="w-3 h-3" />
              Limpar Todos
            </button>
          )}
          {onResetCentrosCusto && (
            <button
              onClick={() => {
                if (window.confirm("Deseja restaurar os centros de custo padrão da LHG Mining?")) {
                  onResetCentrosCusto();
                }
              }}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-[10px] font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer"
              title="Restaurar centros de custo padrão"
            >
              <RotateCcw className="w-3 h-3" />
              Restaurar Padrão
            </button>
          )}
        </div>

        <div className="flex items-center gap-4 text-xs font-mono text-gray-500">
          <div>
            Total cadastrado: <span className="font-bold text-gray-800">{centrosCusto.length}</span>
          </div>
          <div className="h-3 w-px bg-gray-200" />
          <div>
            Em uso por colaboradores: <span className="font-bold text-[#FF6321]">{allUsers.filter(u => u.centroCusto).length}</span>
          </div>
        </div>
      </div>

      {/* Main Grid/List Container */}
      <div className="p-6">
        {filteredCCs.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <Briefcase className="w-8 h-8 text-gray-300 mx-auto mb-3" />
            <p className="text-xs font-bold text-gray-500 font-mono">Nenhum Centro de Custo encontrado</p>
            <p className="text-[10px] text-gray-400 mt-1">Experimente alterar a sua busca ou adicione um novo registro.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCCs.map(cc => {
              const count = getCCUserCount(cc);
              return (
                <div
                  key={cc}
                  className="p-4 rounded-xl border border-gray-150 hover:border-[#FF6321]/40 hover:shadow-xs transition-all flex items-center justify-between gap-4 bg-white"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-gray-900 tracking-tight truncate">
                      {cc}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Users className="w-3 h-3 text-gray-400" />
                      <p className="text-[10px] text-gray-500 font-mono">
                        {count} {count === 1 ? 'colaborador' : 'colaboradores'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleOpenEdit(cc)}
                      title="Editar"
                      className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-[#FF6321] rounded-lg transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(cc)}
                      title="Excluir"
                      className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CREATE & EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-gray-100">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#FF6321]" />
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-tight">
                  {modalMode === 'create' ? 'Cadastrar Centro de Custo' : 'Editar Centro de Custo'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 hover:bg-gray-250 rounded-lg text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {ccError && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-xl flex gap-2 text-[11px] text-red-600 font-bold">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{ccError}</span>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-extrabold text-gray-700 uppercase mb-1 tracking-wider">
                  Nome / Código do Centro de Custo
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: 6000 - Tecnologia da Informação"
                  value={ccInput}
                  onChange={(e) => {
                    setCcInput(e.target.value);
                    if (ccError) setCcError('');
                  }}
                  className="w-full bg-gray-50 border border-gray-250 rounded-xl p-3 text-xs font-bold text-gray-800 focus:bg-white focus:ring-2 focus:ring-[#FF6321]/15 focus:border-[#FF6321] outline-hidden transition-all"
                  autoFocus
                />
                <p className="text-[10px] text-gray-400 mt-1.5 font-mono leading-relaxed">
                  Padrão sugerido: <span className="font-bold text-gray-600">Código - Descrição</span>
                </p>
              </div>

              {modalMode === 'edit' && getCCUserCount(editingCC) > 0 && (
                <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl flex gap-2 text-[10px] text-amber-700 leading-normal font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                  <span>
                    Atenção: Ao atualizar, todos os {getCCUserCount(editingCC)} colaboradores e os agendamentos vinculados a este Centro de Custo serão atualizados automaticamente para manter a integridade dos relatórios.
                  </span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-500 hover:text-gray-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#FF6321] hover:bg-[#e04f14] text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1 cursor-pointer shadow-xs"
                >
                  <Check className="w-3.5 h-3.5" />
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

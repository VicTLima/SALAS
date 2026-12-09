import React, { useState } from 'react';
import { SimulatedEmail } from '../types';
import { Mail, Trash2, Calendar, Clock, Eye, X, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface EmailSimulatorProps {
  emails: SimulatedEmail[];
  onClearEmails: () => void;
}

export default function EmailSimulator({ emails, onClearEmails }: EmailSimulatorProps) {
  const [selectedEmail, setSelectedEmail] = useState<SimulatedEmail | null>(null);

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden">
      <div className="p-5 border-b border-gray-50 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center text-[#FF6321]">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-gray-800 text-sm tracking-tight flex items-center gap-1.5">
              Simulador de Notificações por E-mail
              <span className="bg-[#FF6321]/10 text-[#FF6321] text-[10px] font-bold px-1.5 py-0.5 rounded-full font-mono">
                {emails.length} enviadas
              </span>
            </h3>
            <p className="text-xs text-gray-400">Verifique as notificações e alertas automáticos disparados pelo sistema</p>
          </div>
        </div>

        {emails.length > 0 && (
          <button
            onClick={onClearEmails}
            className="text-xs text-gray-400 hover:text-red-500 font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            id="btn-clear-emails"
          >
            <Trash2 className="w-3.5 h-3.5" /> Limpar Log
          </button>
        )}
      </div>

      {emails.length === 0 ? (
        <div className="p-10 text-center flex flex-col items-center justify-center text-gray-400">
          <Mail className="w-8 h-8 stroke-1 text-gray-300 mb-2" />
          <p className="text-xs font-mono">Nenhum e-mail enviado recentemente.</p>
          <p className="text-[10px] text-gray-400 max-w-xs mt-1">
            Faça um agendamento, cancele uma reserva ou sinalize ausência para ver os e-mails disparados em tempo real!
          </p>
        </div>
      ) : (
        <div className="divide-y divide-gray-50 max-h-[360px] overflow-y-auto">
          {emails.slice().reverse().map((mail) => (
            <div 
              key={mail.id} 
              className="p-4 hover:bg-gray-50/50 transition-colors flex items-start justify-between gap-3 text-xs"
            >
              <div className="space-y-1 w-full min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-gray-800 truncate">Para: {mail.to}</span>
                  <span className="text-[10px] text-gray-400 font-mono flex items-center gap-0.5 shrink-0">
                    <Clock className="w-3 h-3" /> {new Date(mail.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>
                <div className="font-bold text-[#FF6321] font-sans truncate">{mail.subject}</div>
                <p className="text-gray-500 font-mono text-[11px] line-clamp-2 leading-relaxed bg-gray-50 p-2 rounded-lg mt-1 whitespace-pre-line">
                  {mail.body}
                </p>
              </div>

              <button
                onClick={() => setSelectedEmail(mail)}
                className="p-1.5 text-gray-400 hover:text-slate-700 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer shrink-0"
                title="Visualizar e-mail completo"
                id={`btn-view-email-${mail.id}`}
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Detail Email Modal */}
      <AnimatePresence>
        {selectedEmail && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 shadow-2xl max-w-md w-full border border-gray-100 text-xs"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-3.5 mb-3.5">
                <div className="flex items-center gap-1.5 font-bold text-gray-800 text-sm">
                  <Send className="w-4 h-4 text-[#FF6321]" /> Visualizador de Notificação
                </div>
                <button 
                  onClick={() => setSelectedEmail(null)}
                  className="p-1 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-50 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div className="bg-gray-50 p-3 rounded-xl space-y-1 border border-gray-100 font-mono text-[11px]">
                  <div><strong className="text-gray-700">De:</strong> sistema@lhgmining.com.br</div>
                  <div><strong className="text-gray-700">Para:</strong> {selectedEmail.to}</div>
                  <div><strong className="text-gray-700">Assunto:</strong> <span className="text-[#FF6321] font-semibold">{selectedEmail.subject}</span></div>
                  <div><strong className="text-gray-700">Enviado:</strong> {new Date(selectedEmail.timestamp).toLocaleString('pt-BR')}</div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase tracking-wider font-mono">CONTEÚDO DO E-MAIL</label>
                  <div className="bg-amber-50/30 text-gray-700 font-mono text-[11px] leading-relaxed p-4 rounded-xl border border-amber-100 whitespace-pre-wrap max-h-48 overflow-y-auto">
                    {selectedEmail.body}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  onClick={() => setSelectedEmail(null)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

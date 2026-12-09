import React, { useState, useEffect } from 'react';
import { 
  User, 
  Room, 
  Booking, 
  Desk, 
  DeskBooking, 
  DeskAbsence, 
  SimulatedEmail 
} from './types';
import { 
  INITIAL_USERS, 
  INITIAL_ROOMS, 
  INITIAL_BOOKINGS, 
  INITIAL_DESKS, 
  INITIAL_ABSENCES, 
  INITIAL_DESK_BOOKINGS, 
  INITIAL_EMAILS, 
  INITIAL_CENTROS_CUSTO,
  getLocalStorage, 
  setLocalStorage 
} from './data';
import Header from './components/Header';
import RoomBookingSystem from './components/RoomBookingSystem';
import WorkstationBookingSystem from './components/WorkstationBookingSystem';
import EmailSimulator from './components/EmailSimulator';
import CostCenterManagement from './components/CostCenterManagement';
import CollaboratorManagement from './components/CollaboratorManagement';
import { 
  Calendar, 
  Layers, 
  Sliders, 
  Mail, 
  Briefcase, 
  Clock, 
  TrendingUp, 
  CheckCircle, 
  ShieldAlert,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // 1. Core States, initialized from localStorage if present with clean slate detection
  const [allUsers, setAllUsers] = useState<User[]>(() => {
    const cached = getLocalStorage<User[]>('allUsers', []);
    // Se o cache contiver menos colaboradores do que a nova lista completa, reinicializa para carregar a lista nova
    if (cached.length < INITIAL_USERS.length) {
      return INITIAL_USERS;
    }
    return cached;
  });
  const [rooms, setRooms] = useState<Room[]>(() => getLocalStorage('rooms', INITIAL_ROOMS));
  const [bookings, setBookings] = useState<Booking[]>(() => getLocalStorage('bookings', INITIAL_BOOKINGS));
  const [desks, setDesks] = useState<Desk[]>(() => {
    const cached = getLocalStorage<Desk[]>('desks', []);
    if (cached.length !== INITIAL_DESKS.length) {
      return INITIAL_DESKS;
    }
    return cached;
  });
  const [deskBookings, setDeskBookings] = useState<DeskBooking[]>(() => getLocalStorage('deskBookings', INITIAL_DESK_BOOKINGS));
  const [absences, setAbsences] = useState<DeskAbsence[]>(() => getLocalStorage('absences', INITIAL_ABSENCES));
  const [emails, setEmails] = useState<SimulatedEmail[]>(() => getLocalStorage('emails', INITIAL_EMAILS));
  const [centrosCusto, setCentrosCusto] = useState<string[]>(() => {
    const cached = getLocalStorage<string[]>('centrosCusto', []);
    // Se o cache for diferente em tamanho da lista padrão atualizada, reinicializa
    if (cached.length < INITIAL_CENTROS_CUSTO.length) {
      return INITIAL_CENTROS_CUSTO;
    }
    return cached.length > 0 ? cached : INITIAL_CENTROS_CUSTO;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const seenIds = new Set<string>();
    const seenMatriculas = new Set<string>();
    const processed = INITIAL_USERS.map((u, idx) => {
      let uniqueId = u.id;
      if (seenIds.has(uniqueId)) { uniqueId = `${u.id}_dup_${idx}`; }
      seenIds.add(uniqueId);
      let uniqueMatricula = u.matricula;
      if (seenMatriculas.has(uniqueMatricula.toUpperCase())) { uniqueMatricula = `${u.matricula}_DUP_${idx}`; }
      seenMatriculas.add(uniqueMatricula.toUpperCase());
      return { ...u, id: uniqueId, matricula: uniqueMatricula };
    });
    return processed.find(u => u.matricula === 'LHG1005') || processed.find(u => u.role === 'admin') || processed[0];
  });
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });
  const [activeMainTab, setActiveMainTab] = useState<'rooms' | 'desks' | 'emails' | 'costcenters' | 'collaborators'>('rooms');

  // Sync to local storage whenever states change
  useEffect(() => { setLocalStorage('allUsers', allUsers); }, [allUsers]);
  useEffect(() => { setLocalStorage('rooms', rooms); }, [rooms]);
  useEffect(() => { setLocalStorage('bookings', bookings); }, [bookings]);
  useEffect(() => { setLocalStorage('desks', desks); }, [desks]);
  useEffect(() => { setLocalStorage('deskBookings', deskBookings); }, [deskBookings]);
  useEffect(() => { setLocalStorage('absences', absences); }, [absences]);
  useEffect(() => { setLocalStorage('emails', emails); }, [emails]);
  useEffect(() => { setLocalStorage('centrosCusto', centrosCusto); }, [centrosCusto]);
  useEffect(() => { setLocalStorage('currentUser', currentUser); }, [currentUser]);

  // Redireciona usuários não administradores das abas restritas (Centros de Custo e Colaboradores) para Salas
  useEffect(() => {
    if (currentUser?.role !== 'admin' && (activeMainTab === 'costcenters' || activeMainTab === 'collaborators')) {
      setActiveMainTab('rooms');
    }
  }, [currentUser, activeMainTab]);

  // Migration to replace old names with Administrador in cached localStorage states
  useEffect(() => {
    const updatedUsers = allUsers.map(u => {
      if (u.matricula === 'LHG1005' && (u.nome !== 'Administrador' || u.email !== 'vicentel2007@outlook.com')) {
        return { ...u, nome: 'Administrador', email: 'vicentel2007@outlook.com' };
      }
      return u;
    });
    if (JSON.stringify(updatedUsers) !== JSON.stringify(allUsers)) {
      setAllUsers(updatedUsers);
    }
    const fixedAdmin = updatedUsers.find(u => u.matricula === 'LHG1005') || {
      id: "usr_5",
      matricula: "LHG1005",
      nome: "Administrador",
      email: "vicentel2007@outlook.com",
      centroCusto: "1010 - Diretoria",
      sector: "Diretoria",
      role: "admin" as const
    };
    if (!currentUser || currentUser.matricula !== 'LHG1005' || currentUser.nome !== 'Administrador' || currentUser.email !== 'vicentel2007@outlook.com') {
      setCurrentUser(fixedAdmin);
    }
  }, [allUsers, currentUser]);

  // Handle identification logic
  const handleIdentify = (matricula: string): boolean => {
    // Keep fixed to the admin user, don't allow changing
    return false;
  };

  const handleLogout = () => {
    // No-op to fix the administrator without possibility of alteration
  };

  const handleQuickSelectUser = (user: User) => {
    // No-op to fix the administrator without possibility of alteration
  };

  const handleRegisterUser = (newUser: User) => {
    setAllUsers(prev => {
      if (prev.some(u => u.matricula.toUpperCase() === newUser.matricula.toUpperCase())) {
        return prev;
      }
      return [...prev, newUser];
    });
    // Do not switch currentUser to the newly registered collaborator
  };

  const handleUpdateUser = (updatedUser: User) => {
    setAllUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    
    // Update active current user if they are the one being edited
    if (currentUser && currentUser.id === updatedUser.id) {
      setCurrentUser(updatedUser);
    }

    // Cascading update for room bookings
    setBookings(prev => prev.map(b => {
      const bUser = allUsers.find(u => u.id === updatedUser.id);
      if (bUser && b.userMatricula.toUpperCase() === bUser.matricula.toUpperCase()) {
        return {
          ...b,
          userMatricula: updatedUser.matricula,
          userName: updatedUser.nome,
          userEmail: updatedUser.email,
          userCentroCusto: updatedUser.centroCusto
        };
      }
      return b;
    }));

    // Cascading update for workstation bookings
    setDeskBookings(prev => prev.map(db => {
      const dbUser = allUsers.find(u => u.id === updatedUser.id);
      if (dbUser && db.userMatricula.toUpperCase() === dbUser.matricula.toUpperCase()) {
        return {
          ...db,
          userMatricula: updatedUser.matricula,
          userName: updatedUser.nome,
          userEmail: updatedUser.email,
          userCentroCusto: updatedUser.centroCusto
        };
      }
      return db;
    }));

    // Cascading update for absences
    setAbsences(prev => prev.map(a => {
      const aUser = allUsers.find(u => u.id === updatedUser.id);
      if (aUser && a.userMatricula.toUpperCase() === aUser.matricula.toUpperCase()) {
        return {
          ...a,
          userMatricula: updatedUser.matricula,
          userName: updatedUser.nome
        };
      }
      return a;
    }));
  };

  const handleDeleteUser = (userId: string) => {
    setAllUsers(prev => prev.filter(u => u.id !== userId));
  };

  // Automated notification mail trigger
  const handleTriggerEmail = (to: string, subject: string, body: string) => {
    const newMail: SimulatedEmail = {
      id: `mail_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      to,
      subject,
      body,
      timestamp: new Date().toISOString()
    };
    setEmails(prev => [...prev, newMail]);
  };

  const handleClearEmails = () => {
    setEmails([]);
  };

  // ROOM BOOKINGS OPERATORS
  const handleAddBooking = (newBooking: Booking) => {
    setBookings(prev => [...prev, newBooking]);
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings(prev => prev.filter(b => b.id !== bookingId));
  };

  // WORKSTATIONS OPERATORS
  const handleAddAbsence = (deskId: string) => {
    if (!currentUser) return;
    const newAbsence: DeskAbsence = {
      id: `abs_${Date.now()}`,
      deskId,
      userMatricula: currentUser.matricula,
      userName: currentUser.nome,
      date: selectedDate
    };
    setAbsences(prev => [...prev, newAbsence]);
  };

  const handleRemoveAbsence = (deskId: string) => {
    setAbsences(prev => prev.filter(a => !(a.deskId === deskId && a.date === selectedDate)));
  };

  const handleAddDeskBooking = (deskId: string, deskName: string, details?: { startDate?: string; endDate?: string; startTime?: string; endTime?: string }, requester?: User) => {
    if (!currentUser) return;
    const userToUse = requester || currentUser;
    const newDeskBooking: DeskBooking = {
      id: `dbook_${Date.now()}`,
      deskId,
      deskName,
      userMatricula: userToUse.matricula,
      userName: userToUse.nome,
      userEmail: userToUse.email,
      userCentroCusto: userToUse.centroCusto,
      date: details?.startDate || selectedDate,
      status: 'confirmed',
      startDate: details?.startDate,
      endDate: details?.endDate,
      startTime: details?.startTime,
      endTime: details?.endTime
    };
    setDeskBookings(prev => [...prev, newDeskBooking]);
  };

  const handleCancelDeskBooking = (bookingId: string) => {
    setDeskBookings(prev => prev.map(db => db.id === bookingId ? { ...db, status: 'cancelled' as const } : db).filter(db => db.status !== 'cancelled'));
  };

  // CC auxiliary CRUD operators
  const handleAddCentroCusto = (newCC: string) => {
    setCentrosCusto(prev => {
      if (prev.includes(newCC)) return prev;
      return [...prev, newCC];
    });
  };

  const handleUpdateCentroCusto = (oldCC: string, newCC: string) => {
    // 1. Update the Cost Center list
    setCentrosCusto(prev => prev.map(cc => cc === oldCC ? newCC : cc));

    // 2. Update all users that are associated with the old cost center
    setAllUsers(prevUsers => prevUsers.map(user => {
      if (user.centroCusto === oldCC) {
        return { ...user, centroCusto: newCC };
      }
      return user;
    }));

    // 3. Update active current user if they belong to it
    if (currentUser && currentUser.centroCusto === oldCC) {
      setCurrentUser(prevUser => prevUser ? { ...prevUser, centroCusto: newCC } : null);
    }

    // 4. Update meeting room bookings
    setBookings(prevBookings => prevBookings.map(b => {
      if (b.userCentroCusto === oldCC) {
        return { ...b, userCentroCusto: newCC };
      }
      return b;
    }));

    // 5. Update workstation desk bookings
    setDeskBookings(prevDeskBookings => prevDeskBookings.map(db => {
      if (db.userCentroCusto === oldCC) {
        return { ...db, userCentroCusto: newCC };
      }
      return db;
    }));
  };

  const handleDeleteCentroCusto = (ccToDelete: string) => {
    // 1. Delete from list
    setCentrosCusto(prev => prev.filter(cc => cc !== ccToDelete));

    // 2. Remove from users
    setAllUsers(prevUsers => prevUsers.map(user => {
      if (user.centroCusto === ccToDelete) {
        return { ...user, centroCusto: '' };
      }
      return user;
    }));

    // 3. Remove from currentUser
    if (currentUser && currentUser.centroCusto === ccToDelete) {
      setCurrentUser(prevUser => prevUser ? { ...prevUser, centroCusto: '' } : null);
    }

    // 4. Clear from meeting room bookings
    setBookings(prevBookings => prevBookings.map(b => {
      if (b.userCentroCusto === ccToDelete) {
        return { ...b, userCentroCusto: '' };
      }
      return b;
    }));

    // 5. Clear from workstation desk bookings
    setDeskBookings(prevDeskBookings => prevDeskBookings.map(db => {
      if (db.userCentroCusto === ccToDelete) {
        return { ...db, userCentroCusto: '' };
      }
      return db;
    }));
  };

  const handleClearAllCentrosCusto = () => {
    setCentrosCusto([]);
  };

  const handleResetCentrosCusto = () => {
    setCentrosCusto(INITIAL_CENTROS_CUSTO);
  };

  // Dynamic KPI stats for current date
  const activeRoomsBookedCount = bookings.filter(b => b.date === selectedDate && b.status === 'confirmed').length;
  const activeDesksBookedCount = deskBookings.filter(db => {
    if (db.status !== 'confirmed') return false;
    if (db.startDate && db.endDate) {
      return selectedDate >= db.startDate && selectedDate <= db.endDate;
    }
    return db.date === selectedDate;
  }).length;
  const activeAbsencesCount = absences.filter(a => a.date === selectedDate).length;

  return (
    <div className="h-screen w-screen bg-[#F8FAFC] text-slate-800 flex overflow-hidden font-sans selection:bg-[#FF6321]/15 selection:text-[#FF6321]">
      
      {/* 1. Left Sidebar - Desktop only */}
      <aside className="w-64 bg-[#0F172A] text-white flex flex-col shrink-0 hidden md:flex border-r border-slate-800">
        {/* Sidebar Logo Header */}
        <div className="p-6 flex items-center gap-3 border-b border-slate-800/40">
          <div className="w-10 h-10 bg-[#FF6321] rounded flex items-center justify-center font-bold text-xl italic text-white shadow-lg shadow-[#FF6321]/20 shrink-0">
            LHG
          </div>
          <div className="leading-none">
            <h1 className="text-sm font-bold tracking-tight text-white">MINING</h1>
            <p className="text-[10px] opacity-60 uppercase tracking-widest text-slate-400">Corporativo</p>
          </div>
        </div>

        {/* Sidebar Vertical Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          <div className="text-[10px] font-bold text-slate-500 uppercase px-2 mb-2 tracking-wider font-mono">Menu Principal</div>
          
          <button
            onClick={() => setActiveMainTab('rooms')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold tracking-tight transition-all text-left cursor-pointer ${
              activeMainTab === 'rooms'
                ? 'bg-[#FF6321] text-white shadow-md shadow-[#FF6321]/15'
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
            }`}
          >
            🏢 Salas de Reunião
          </button>

          <button
            onClick={() => setActiveMainTab('desks')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold tracking-tight transition-all text-left cursor-pointer ${
              activeMainTab === 'desks'
                ? 'bg-[#FF6321] text-white shadow-md shadow-[#FF6321]/15'
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
            }`}
          >
            🖥️ Estações (Desks)
          </button>

          {currentUser?.role === 'admin' && (
            <>
              <button
                onClick={() => setActiveMainTab('costcenters')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold tracking-tight transition-all text-left cursor-pointer ${
                  activeMainTab === 'costcenters'
                    ? 'bg-[#FF6321] text-white shadow-md shadow-[#FF6321]/15'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                }`}
              >
                💼 Centros de Custo
              </button>

              <button
                onClick={() => setActiveMainTab('collaborators')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold tracking-tight transition-all text-left cursor-pointer ${
                  activeMainTab === 'collaborators'
                    ? 'bg-[#FF6321] text-white shadow-md shadow-[#FF6321]/15'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                }`}
              >
                👥 Colaboradores
              </button>
            </>
          )}



          {/* Sidebar button for notification logs removed as requested */}
        </nav>

        {/* Sidebar Footer Identity */}
        <div className="p-4 mt-auto border-t border-slate-800 bg-slate-950/40">
          {currentUser ? (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                {currentUser.nome.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div className="leading-tight overflow-hidden">
                <p className="text-xs font-bold text-slate-200 truncate">{currentUser.nome}</p>
                <p className="text-[10px] text-slate-500 font-mono uppercase truncate">{currentUser.matricula}</p>
                {currentUser.telefone && (
                  <p className="text-[9px] text-slate-400 font-mono truncate">{currentUser.telefone}</p>
                )}
              </div>
            </div>
          ) : (
            <p className="text-[11px] text-slate-500 italic font-mono text-center py-1">Sem usuário identificado</p>
          )}
        </div>
      </aside>

      {/* 2. Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        
        {/* Header bar */}
        <Header 
          currentUser={currentUser}
          allUsers={allUsers}
          onIdentify={handleIdentify}
          onLogout={handleLogout}
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          onQuickSelectUser={handleQuickSelectUser}
          onRegisterUser={handleRegisterUser}
          centrosCusto={centrosCusto}
        />

        {/* Scrollable Viewport Container */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <div className="max-w-7xl mx-auto space-y-6">

            {/* Mobile Navigation Tabs (Only visible when desktop left-sidebar is hidden) */}
            <div className="md:hidden bg-white rounded-2xl border border-gray-150 shadow-2xs p-1 flex flex-wrap gap-1">
              <button
                onClick={() => setActiveMainTab('rooms')}
                className={`flex-1 py-2 px-2.5 rounded-xl text-[11px] font-bold tracking-tight flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeMainTab === 'rooms' 
                    ? 'bg-slate-900 text-white shadow-xs' 
                    : 'bg-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                🏢 Salas
              </button>
              
              <button
                onClick={() => setActiveMainTab('desks')}
                className={`flex-1 py-2 px-2.5 rounded-xl text-[11px] font-bold tracking-tight flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeMainTab === 'desks' 
                    ? 'bg-slate-900 text-white shadow-xs' 
                    : 'bg-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                🖥️ Desks
              </button>

              {currentUser?.role === 'admin' && (
                <>
                  <button
                    onClick={() => setActiveMainTab('costcenters')}
                    className={`flex-1 py-2 px-2.5 rounded-xl text-[11px] font-bold tracking-tight flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      activeMainTab === 'costcenters' 
                        ? 'bg-slate-900 text-white shadow-xs' 
                        : 'bg-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    💼 C. Custos
                  </button>

                  <button
                    onClick={() => setActiveMainTab('collaborators')}
                    className={`flex-1 py-2 px-2.5 rounded-xl text-[11px] font-bold tracking-tight flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      activeMainTab === 'collaborators' 
                        ? 'bg-slate-900 text-white shadow-xs' 
                        : 'bg-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    👥 Colab.
                  </button>
                </>
              )}



              {/* Mobile button for logs removed as requested */}
            </div>

            {/* Statistics cards removed as requested */}

            {/* Dynamic Active view Panel */}
            <div className="relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMainTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  
                  {activeMainTab === 'rooms' && (
                    <RoomBookingSystem 
                      rooms={rooms}
                      bookings={bookings.filter(b => b.date >= selectedDate)}
                      currentUser={currentUser}
                      selectedDate={selectedDate}
                      onAddBooking={handleAddBooking}
                      onCancelBooking={handleCancelBooking}
                      onTriggerEmail={handleTriggerEmail}
                      onUpdateRooms={setRooms}
                      onUpdateBookings={setBookings}
                      allUsers={allUsers}
                    />
                  )}

                  {activeMainTab === 'desks' && (
                    <WorkstationBookingSystem 
                      desks={desks}
                      absences={absences}
                      deskBookings={deskBookings}
                      currentUser={currentUser}
                      selectedDate={selectedDate}
                      onAddAbsence={handleAddAbsence}
                      onRemoveAbsence={handleRemoveAbsence}
                      onAddDeskBooking={handleAddDeskBooking}
                      onCancelDeskBooking={handleCancelDeskBooking}
                      onTriggerEmail={handleTriggerEmail}
                      onUpdateDesks={setDesks}
                      onUpdateAbsences={setAbsences}
                      onUpdateDeskBookings={setDeskBookings}
                      allUsers={allUsers}
                    />
                  )}

                  {activeMainTab === 'costcenters' && (
                    <CostCenterManagement
                      centrosCusto={centrosCusto}
                      allUsers={allUsers}
                      bookings={bookings}
                      deskBookings={deskBookings}
                      onAddCentroCusto={handleAddCentroCusto}
                      onUpdateCentroCusto={handleUpdateCentroCusto}
                      onDeleteCentroCusto={handleDeleteCentroCusto}
                      onClearAllCentrosCusto={handleClearAllCentrosCusto}
                      onResetCentrosCusto={handleResetCentrosCusto}
                    />
                  )}

                  {activeMainTab === 'collaborators' && (
                    <CollaboratorManagement
                      allUsers={allUsers}
                      centrosCusto={centrosCusto}
                      currentUser={currentUser}
                      onRegisterUser={handleRegisterUser}
                      onUpdateUser={handleUpdateUser}
                      onDeleteUser={handleDeleteUser}
                    />
                  )}



                  {/* Emails simulator view removed as requested */}

                </motion.div>
              </AnimatePresence>
            </div>

          </div>
        </main>

        {/* Humble, clean footer */}
        <footer className="bg-white border-t border-gray-150 py-4 text-xs text-center text-gray-400 font-mono mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-1">
            <p>© 2026 LHG Mining - Portal do Colaborador. Todos os direitos reservados.</p>
            <p className="text-[9px] text-gray-300">Desenvolvido em conformidade com as regras corporativas de compliance de recursos físicos e logísticos.</p>
          </div>
        </footer>

      </div>

    </div>
  );
}

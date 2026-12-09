import React, { useState } from 'react';
import { Desk, DeskAbsence, DeskBooking, User } from '../types';
import { 
  User as UserIcon, 
  Filter, 
  MapPin, 
  CheckCircle, 
  AlertTriangle, 
  CalendarOff, 
  Undo2, 
  Info,
  CalendarCheck,
  UserMinus,
  Briefcase,
  Plus,
  Calendar,
  X,
  Check,
  Building,
  Trash2,
  Edit,
  Mail,
  MessageSquare,
  Download,
  FileSpreadsheet,
  FileText,
  Copy
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface WorkstationBookingSystemProps {
  desks: Desk[];
  absences: DeskAbsence[];
  deskBookings: DeskBooking[];
  currentUser: User | null;
  selectedDate: string;
  onAddAbsence: (deskId: string) => void;
  onRemoveAbsence: (deskId: string) => void;
  onAddDeskBooking: (deskId: string, deskName: string, details?: { startDate?: string; endDate?: string; startTime?: string; endTime?: string }, requester?: User) => void;
  onCancelDeskBooking: (bookingId: string) => void;
  onTriggerEmail: (to: string, subject: string, body: string) => void;
  onUpdateDesks?: (desks: Desk[]) => void;
  onUpdateAbsences?: (absences: DeskAbsence[]) => void;
  onUpdateDeskBookings?: (bookings: DeskBooking[]) => void;
  allUsers?: User[];
}

export default function WorkstationBookingSystem({
  desks,
  absences,
  deskBookings,
  currentUser,
  selectedDate,
  onAddAbsence,
  onRemoveAbsence,
  onAddDeskBooking,
  onCancelDeskBooking,
  onTriggerEmail,
  onUpdateDesks,
  onUpdateAbsences,
  onUpdateDeskBookings,
  allUsers = [],
}: WorkstationBookingSystemProps) {
  const [selectedOccupancyFilter, setSelectedOccupancyFilter] = useState<string>('TODOS');
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [activeRegistryTab, setActiveRegistryTab] = useState<'desks' | 'absences' | 'bookings'>('bookings');

  // Desk Registration states
  const [isDeskModalOpen, setIsDeskModalOpen] = useState(false);
  const [editingDesk, setEditingDesk] = useState<Desk | null>(null);
  const [newDeskName, setNewDeskName] = useState('');
  const [newDeskSector, setNewDeskSector] = useState('Engenharia');
  const [newDeskAssignedUserMatricula, setNewDeskAssignedUserMatricula] = useState('');
  const [deskErrorMsg, setDeskErrorMsg] = useState('');

  // Planned Absence states
  const [isAbsenceModalOpen, setIsAbsenceModalOpen] = useState(false);
  const [absenceUserMatricula, setAbsenceUserMatricula] = useState('');
  const [absenceStartDate, setAbsenceStartDate] = useState(selectedDate);
  const [absenceEndDate, setAbsenceEndDate] = useState(selectedDate);
  const [absenceErrorMsg, setAbsenceErrorMsg] = useState('');

  // Workstation Booking Form states
  const [isBookDeskModalOpen, setIsBookDeskModalOpen] = useState(false);
  const [bookingSelectedDeskId, setBookingSelectedDeskId] = useState('');
  const [bookingStartDate, setBookingStartDate] = useState(selectedDate);
  const [bookingEndDate, setBookingEndDate] = useState(selectedDate);
  const [bookingStartTime, setBookingStartTime] = useState('08:00');
  const [bookingEndTime, setBookingEndTime] = useState('18:00');
  const [bookingErrorMsg, setBookingErrorMsg] = useState('');
  const [bookingSelectedRequesterId, setBookingSelectedRequesterId] = useState<string>('');

  // Collaborator message sending popup states
  const [isMessagePopupOpen, setIsMessagePopupOpen] = useState(false);
  const [customMessage, setCustomMessage] = useState('');
  const [pendingBookingData, setPendingBookingData] = useState<{
    desk: Desk;
    requester: User;
    startDate: string;
    endDate: string;
    startTime: string;
    endTime: string;
  } | null>(null);

  // Data Extraction / Export states
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportDataset, setExportDataset] = useState<'occupancy' | 'desks' | 'bookings' | 'absences'>('occupancy');
  const [exportSectorFilter, setExportSectorFilter] = useState<string>('TODOS');
  const [exportReferenceDate, setExportReferenceDate] = useState<string>(selectedDate);
  const [exportCopied, setExportCopied] = useState(false);

  // Get distinct list of sectors for filters
  const sectors = ['TODOS', 'Engenharia', 'Planejamento', 'Operações', 'Recursos Humanos', 'Financeiro', 'Administrativo', 'Diretoria'];

  // Check state for each desk on selectedDate
  const getDeskStatus = (desk: Desk) => {
    // 1. Is there an absence registered today?
    const isAbsent = absences.some(a => a.deskId === desk.id && a.date === selectedDate);
    
    // 2. Is there a booking registered today?
    const booking = deskBookings.find(db => {
      if (db.deskId !== desk.id || db.status !== 'confirmed') return false;
      if (db.startDate && db.endDate) {
        return selectedDate >= db.startDate && selectedDate <= db.endDate;
      }
      return db.date === selectedDate;
    });

    const hasOwner = !!desk.assignedUserMatricula;

    return {
      isAbsent,
      booking,
      hasOwner,
      currentUserIsOwner: currentUser && desk.assignedUserMatricula === currentUser.matricula,
    };
  };

  // Helper check for any specific date
  const getDeskStatusForDate = (desk: Desk, date: string) => {
    const isAbsent = absences.some(a => a.deskId === desk.id && a.date === date);
    const booking = deskBookings.find(db => {
      if (db.deskId !== desk.id || db.status !== 'confirmed') return false;
      if (db.startDate && db.endDate) {
        return date >= db.startDate && date <= db.endDate;
      }
      return db.date === date;
    });
    const hasOwner = !!desk.assignedUserMatricula;
    return { isAbsent, booking, hasOwner };
  };

  const isDeskAvailableForPeriod = (desk: Desk, startDate: string, endDate: string) => {
    let currentDate = new Date(startDate + 'T00:00:00');
    const endDateObj = new Date(endDate + 'T00:00:00');
    
    while (currentDate <= endDateObj) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const { isAbsent, booking, hasOwner } = getDeskStatusForDate(desk, dateStr);
      
      const isFreeAndUnbooked = !hasOwner && !booking;
      const isAbsentAndUnbooked = hasOwner && isAbsent && !booking;
      
      if (!isFreeAndUnbooked && !isAbsentAndUnbooked) {
        return false;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    return true;
  };

  // Extração e Preparação de Dados para Exportação
  const getExportData = () => {
    if (exportDataset === 'occupancy') {
      const filtered = desks.filter(d => exportSectorFilter === 'TODOS' || d.sector === exportSectorFilter);
      const headers = [
        'ID Estação',
        'Nome da Estação',
        'Setor',
        'Tipo de Estação',
        'Colaborador Titular',
        'Matrícula Titular',
        'Status na Data',
        'Titular Ausente',
        'Reserva Ativa',
        'Solicitante da Reserva',
        'Matrícula Solicitante',
        'E-mail Solicitante',
        'Centro de Custo Solicitante',
        'Período Reserva',
        'Horário Reserva'
      ];
      const rows = filtered.map(desk => {
        const { isAbsent, booking, hasOwner } = getDeskStatusForDate(desk, exportReferenceDate);
        let statusStr = 'Livre para Reserva';
        if (booking) {
          statusStr = 'Reservada';
        } else if (hasOwner && isAbsent) {
          statusStr = 'Titular Ausente (Liberada)';
        } else if (hasOwner) {
          statusStr = 'Ocupada pelo Titular';
        }

        const periodStr = booking 
          ? (booking.startDate && booking.endDate ? `${booking.startDate} a ${booking.endDate}` : booking.date)
          : 'N/A';
        const timeStr = booking ? `${booking.startTime || '08:00'} às ${booking.endTime || '18:00'}` : 'N/A';

        return [
          desk.id,
          desk.name,
          desk.sector || 'Geral',
          hasOwner ? 'Fixa (Com Titular)' : 'Rotativa (Pool Livre)',
          desk.assignedUserName || 'Nenhum',
          desk.assignedUserMatricula || 'N/A',
          statusStr,
          isAbsent ? 'Sim' : (hasOwner ? 'Não' : 'N/A'),
          booking ? 'Sim' : 'Não',
          booking?.userName || 'N/A',
          booking?.userMatricula || 'N/A',
          booking?.userEmail || 'N/A',
          booking?.userCentroCusto || 'N/A',
          periodStr,
          timeStr
        ];
      });
      return { 
        title: 'Relatório Completo de Ocupação das Estações',
        headers, 
        rows, 
        filename: `lhg_ocupacao_estacoes_${exportReferenceDate}` 
      };
    }

    if (exportDataset === 'desks') {
      const filtered = desks.filter(d => exportSectorFilter === 'TODOS' || d.sector === exportSectorFilter);
      const headers = [
        'ID Estação',
        'Nome da Estação',
        'Setor',
        'Tipo',
        'Colaborador Titular',
        'Matrícula Titular'
      ];
      const rows = filtered.map(d => [
        d.id,
        d.name,
        d.sector || 'Geral',
        d.assignedUserMatricula ? 'Fixa (Com Titular)' : 'Rotativa / Pool Livre',
        d.assignedUserName || 'Sem Titular Fixo',
        d.assignedUserMatricula || 'N/A'
      ]);
      return { 
        title: 'Cadastro Mestre de Estações de Trabalho',
        headers, 
        rows, 
        filename: `lhg_cadastro_estacoes` 
      };
    }

    if (exportDataset === 'bookings') {
      const filtered = deskBookings.filter(b => {
        if (exportSectorFilter === 'TODOS') return true;
        const desk = desks.find(d => d.id === b.deskId);
        return desk?.sector === exportSectorFilter;
      });
      const headers = [
        'ID Reserva',
        'ID Estação',
        'Nome da Estação',
        'Setor',
        'Solicitante',
        'Matrícula',
        'E-mail',
        'Centro de Custo',
        'Data Início',
        'Data Fim',
        'Horário Início',
        'Horário Fim',
        'Status'
      ];
      const rows = filtered.map(b => {
        const desk = desks.find(d => d.id === b.deskId);
        return [
          b.id,
          b.deskId,
          b.deskName,
          desk?.sector || 'Geral',
          b.userName,
          b.userMatricula,
          b.userEmail,
          b.userCentroCusto,
          b.startDate || b.date,
          b.endDate || b.date,
          b.startTime || '08:00',
          b.endTime || '18:00',
          b.status === 'confirmed' ? 'Confirmada' : 'Cancelada'
        ];
      });
      return { 
        title: 'Histórico de Reservas de Estações',
        headers, 
        rows, 
        filename: `lhg_reservas_estacoes` 
      };
    }

    // absences
    const filtered = absences.filter(a => {
      if (exportSectorFilter === 'TODOS') return true;
      const desk = desks.find(d => d.id === a.deskId);
      return desk?.sector === exportSectorFilter;
    });
    const headers = [
      'ID Ausência',
      'ID Estação',
      'Nome da Estação',
      'Setor',
      'Colaborador Titular',
      'Matrícula',
      'Data da Ausência'
    ];
    const rows = filtered.map(a => {
      const desk = desks.find(d => d.id === a.deskId);
      return [
        a.id,
        a.deskId,
        desk?.name || a.deskId,
        desk?.sector || 'Geral',
        a.userName,
        a.userMatricula,
        a.date
      ];
    });
    return { 
      title: 'Programação de Ausências de Titulares',
      headers, 
      rows, 
      filename: `lhg_ausencias_estacoes` 
    };
  };

  const handleDownloadCSV = () => {
    const { headers, rows, filename } = getExportData();
    const escapeCSV = (val: string | number) => {
      const str = String(val ?? '');
      if (str.includes(';') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const csvContent = '\uFEFF' + [
      headers.map(escapeCSV).join(';'),
      ...rows.map(row => row.map(escapeCSV).join(';'))
    ].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadJSON = () => {
    const { headers, rows, filename } = getExportData();
    const dataObjects = rows.map(row => {
      const obj: Record<string, any> = {};
      headers.forEach((h, idx) => {
        obj[h] = row[idx];
      });
      return obj;
    });

    const jsonContent = JSON.stringify(dataObjects, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyToClipboard = () => {
    const { headers, rows } = getExportData();
    const tsvContent = [
      headers.join('\t'),
      ...rows.map(row => row.map(v => String(v ?? '').replace(/\t/g, ' ')).join('\t'))
    ].join('\n');

    navigator.clipboard.writeText(tsvContent).then(() => {
      setExportCopied(true);
      setTimeout(() => setExportCopied(false), 3000);
    });
  };

  const handleBookDeskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setBookingErrorMsg('Identifique-se com sua matrícula para realizar reservas.');
      return;
    }

    if (!bookingSelectedDeskId) {
      setBookingErrorMsg('Por favor, selecione uma estação de trabalho.');
      return;
    }

    if (!bookingStartDate || !bookingEndDate) {
      setBookingErrorMsg('Defina as datas de início e fim da utilização.');
      return;
    }

    if (bookingStartDate > bookingEndDate) {
      setBookingErrorMsg('A data de início deve ser anterior ou igual à data de término.');
      return;
    }

    if (!bookingStartTime || !bookingEndTime) {
      setBookingErrorMsg('Defina o horário de início e fim da utilização.');
      return;
    }

    if (bookingStartDate === bookingEndDate && bookingStartTime >= bookingEndTime) {
      setBookingErrorMsg('O horário de início deve ser anterior ao horário de término no mesmo dia.');
      return;
    }

    const desk = desks.find(d => d.id === bookingSelectedDeskId);
    if (!desk) {
      setBookingErrorMsg('Estação não encontrada.');
      return;
    }

    // Resolve the selected requester (solicitante) from the dropdown, defaulting to currentUser
    const requester = allUsers.find(u => u.id === bookingSelectedRequesterId) || currentUser;

    // 1. Check for overlapping confirmed booking
    const hasOverlappingBooking = deskBookings.some(db => {
      if (db.deskId !== desk.id || db.status !== 'confirmed') return false;
      const dbStart = db.startDate || db.date;
      const dbEnd = db.endDate || db.date;
      return (bookingStartDate <= dbEnd && bookingEndDate >= dbStart);
    });

    if (hasOverlappingBooking) {
      setBookingErrorMsg('Esta estação de trabalho já possui uma reserva ativa para o período selecionado.');
      return;
    }

    // 2. Check for owner occupancy conflicts
    if (desk.assignedUserMatricula) {
      const isRequesterOwner = requester && requester.matricula === desk.assignedUserMatricula;
      if (isRequesterOwner) {
        setBookingErrorMsg('Você é o proprietário fixo desta estação e já tem direito de uso.');
        return;
      }

      // Check if the owner is absent for ALL dates in the requested range
      let currentDate = new Date(bookingStartDate + 'T00:00:00');
      const endDateObj = new Date(bookingEndDate + 'T00:00:00');
      let daysWithoutAbsence: string[] = [];

      while (currentDate <= endDateObj) {
        const dateStr = currentDate.toISOString().split('T')[0];
        const isOwnerAbsent = absences.some(a => a.deskId === desk.id && a.date === dateStr);
        if (!isOwnerAbsent) {
          const [y, m, d] = dateStr.split('-');
          daysWithoutAbsence.push(`${d}/${m}/${y}`);
        }
        currentDate.setDate(currentDate.getDate() + 1);
      }

      if (daysWithoutAbsence.length > 0) {
        if (daysWithoutAbsence.length === 1) {
          setBookingErrorMsg(`Esta estação possui proprietário fixo (${desk.assignedUserName}) que está presente no dia ${daysWithoutAbsence[0]}.`);
        } else {
          setBookingErrorMsg(`Esta estação possui proprietário fixo (${desk.assignedUserName}) que está presente nos dias: ${daysWithoutAbsence.slice(0, 3).join(', ')}${daysWithoutAbsence.length > 3 ? '...' : ''}.`);
        }
        return;
      }
    }

    const formattedPeriod = bookingStartDate === bookingEndDate 
      ? `no dia ${bookingStartDate}` 
      : `de ${bookingStartDate} a ${bookingEndDate}`;

    // Prepare default message text
    const defaultMsg = `Olá ${requester.nome},\n\nSua reserva de estação foi cadastrada com sucesso.\n\n` +
      `Estação: ${desk.name} (${desk.sector || 'Geral'})\n` +
      `Período: ${formattedPeriod}\n` +
      `Horário: das ${bookingStartTime} às ${bookingEndTime}\n\n` +
      `Bom trabalho!\nLHG Mining`;

    setPendingBookingData({
      desk,
      requester,
      startDate: bookingStartDate,
      endDate: bookingEndDate,
      startTime: bookingStartTime,
      endTime: bookingEndTime
    });
    setCustomMessage(defaultMsg);
    setIsBookDeskModalOpen(false);
    setIsMessagePopupOpen(true);
    setBookingErrorMsg('');
  };

  const handleConfirmMessageAndBook = () => {
    if (!currentUser || !pendingBookingData) return;

    const { desk, requester, startDate, endDate, startTime, endTime } = pendingBookingData;

    onAddDeskBooking(desk.id, desk.name, {
      startDate,
      endDate,
      startTime,
      endTime
    }, requester);

    onTriggerEmail(
      requester.email,
      `Reserva Confirmada - Estação de Trabalho ${desk.name}`,
      customMessage
    );

    showNotification('success', `Reserva realizada com sucesso para a "${desk.name}"! Notificação enviada para ${requester.nome}.`);
    setIsMessagePopupOpen(false);
    setPendingBookingData(null);
  };

  // Has the current user already booked some desk today?
  const currentUserDeskBooking = currentUser 
    ? deskBookings.find(db => db.userMatricula === currentUser.matricula && db.date === selectedDate && db.status === 'confirmed')
    : null;

  // Is current user currently occupying their own fixed desk (not absent)?
  const currentUserOwnsActiveDesk = currentUser 
    ? desks.some(d => d.assignedUserMatricula === currentUser.matricula && !absences.some(a => a.deskId === d.id && a.date === selectedDate))
    : false;

  const handleRegisterAbsence = (desk: Desk) => {
    if (!currentUser) return;
    onAddAbsence(desk.id);

    // Trigger Simulated Email
    onTriggerEmail(
      currentUser.email,
      `Ausência Registrada - Mesa ${desk.name} Liberada`,
      `Olá ${currentUser.nome},\n\nVocê sinalizou que não utilizará sua estação fixa "${desk.name}" no dia ${selectedDate}.\n\n` +
      `Ela foi liberada temporariamente para reserva por outros colaboradores no sistema LHG Mining. Seus colegas agradecem!\n\n` +
      `Você poderá revogar essa ausência a qualquer momento para recuperar seu acesso exclusivo.\n\nAtenciosamente,\nLHG Mining`
    );

    showNotification('success', `Ausência registrada. Sua mesa "${desk.name}" está liberada para uso geral em ${selectedDate}.`);
  };

  const handleRevokeAbsence = (desk: Desk) => {
    if (!currentUser) return;

    // Check if someone already booked it
    const booking = deskBookings.find(db => db.deskId === desk.id && db.date === selectedDate && db.status === 'confirmed');
    if (booking) {
      // Rule: If someone booked it, we warn but allow canceling the guest booking to resume priority
      // or we can cancel it and notify the guest. Let's automatically cancel the guest's booking, notify them, and give the owner back their desk. This is incredibly thorough!
      onCancelDeskBooking(booking.id);
      onTriggerEmail(
        booking.userEmail,
        `Reserva de Estação LHG Cancelada - Prioridade do Proprietário`,
        `Olá ${booking.userName},\n\nSua reserva temporária para a estação "${desk.name}" no dia ${selectedDate} foi cancelada pois o proprietário fixo (${desk.assignedUserName}) revogou sua ausência e retomou o uso exclusivo.\n\n` +
        `Por favor, acesse o painel da LHG Mining para reservar outra estação disponível.\n\nAtenciosamente,\nLHG Mining - Gestão de Espaços`
      );
    }

    onRemoveAbsence(desk.id);

    onTriggerEmail(
      currentUser.email,
      `Retomada de Uso Exclusivo - Mesa ${desk.name}`,
      `Olá ${currentUser.nome},\n\nVocê cancelou sua sinalização de ausência para a data ${selectedDate}.\n\n` +
      `Sua estação fixa "${desk.name}" voltou a ser de seu uso exclusivo para este dia.\n\nLHG Mining`
    );

    showNotification('success', `Uso exclusivo retomado para a "${desk.name}" em ${selectedDate}.`);
  };

  const handleBookDesk = (desk: Desk) => {
    if (!currentUser) {
      showNotification('error', 'Identifique-se com sua matrícula para realizar reservas.');
      return;
    }

    setBookingErrorMsg('');
    setBookingStartDate(selectedDate);
    setBookingEndDate(selectedDate);
    setBookingStartTime('08:00');
    setBookingEndTime('18:00');
    setBookingSelectedDeskId(desk.id);
    setBookingSelectedRequesterId(currentUser?.id || '');
    setIsBookDeskModalOpen(true);
  };

  const handleCancelBooking = (bookingId: string, deskName: string, userEmail: string, userName: string) => {
    onCancelDeskBooking(bookingId);

    onTriggerEmail(
      userEmail,
      `Reserva de Estação Cancelada - ${deskName}`,
      `Olá ${userName},\n\nSeu agendamento para a estação de trabalho "${deskName}" no dia ${selectedDate} foi CANCELADO com sucesso.\n\nLHG Mining`
    );

    showNotification('success', `Reserva da estação "${deskName}" cancelada.`);
  };

  const showNotification = (type: 'success' | 'error', text: string) => {
    setNotificationMsg({ type, text });
    setTimeout(() => {
      setNotificationMsg(null);
    }, 5000);
  };

  const handleOpenEditDesk = (desk: Desk) => {
    setEditingDesk(desk);
    setNewDeskName(desk.name);
    setNewDeskSector(desk.sector || 'Engenharia');
    setNewDeskAssignedUserMatricula(desk.assignedUserMatricula || '');
    setDeskErrorMsg('');
    setIsDeskModalOpen(true);
  };

  const handleDeskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeskName.trim()) {
      setDeskErrorMsg('Por favor, informe o nome da estação.');
      return;
    }

    const nameExists = desks.some(d => 
      d.name.toLowerCase().trim() === newDeskName.toLowerCase().trim() && 
      (!editingDesk || d.id !== editingDesk.id)
    );
    if (nameExists) {
      setDeskErrorMsg('Já existe uma estação com este nome.');
      return;
    }

    const assignedUser = allUsers.find(u => u.matricula === newDeskAssignedUserMatricula);

    if (editingDesk) {
      const updatedDesk: Desk = {
        ...editingDesk,
        name: newDeskName.trim(),
        sector: newDeskSector,
        assignedUserMatricula: newDeskAssignedUserMatricula || undefined,
        assignedUserName: assignedUser ? assignedUser.nome : undefined,
      };

      if (onUpdateDesks) {
        onUpdateDesks(desks.map(d => d.id === editingDesk.id ? updatedDesk : d));
        
        if (onUpdateDeskBookings) {
          const updatedBookings = deskBookings.map(b => b.deskId === editingDesk.id ? {
            ...b,
            deskName: newDeskName.trim()
          } : b);
          onUpdateDeskBookings(updatedBookings);
        }

        showNotification('success', `Estação "${updatedDesk.name}" atualizada com sucesso!`);
        setIsDeskModalOpen(false);
        setNewDeskName('');
        setNewDeskAssignedUserMatricula('');
        setDeskErrorMsg('');
        setEditingDesk(null);
      } else {
        setDeskErrorMsg('Erro interno ao salvar estação.');
      }
    } else {
      const newDesk: Desk = {
        id: `desk_${Date.now()}`,
        name: newDeskName.trim(),
        sector: newDeskSector,
        assignedUserMatricula: newDeskAssignedUserMatricula || undefined,
        assignedUserName: assignedUser ? assignedUser.nome : undefined,
      };

      if (onUpdateDesks) {
        onUpdateDesks([...desks, newDesk]);
        showNotification('success', `Estação "${newDesk.name}" cadastrada com sucesso!`);
        setIsDeskModalOpen(false);
        setNewDeskName('');
        setNewDeskAssignedUserMatricula('');
        setDeskErrorMsg('');
      } else {
        setDeskErrorMsg('Erro interno ao salvar estação.');
      }
    }
  };

  const handleAbsenceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!absenceUserMatricula) {
      setAbsenceErrorMsg('Selecione o colaborador residente.');
      return;
    }

    if (!absenceStartDate || !absenceEndDate) {
      setAbsenceErrorMsg('Selecione as datas de início e fim.');
      return;
    }

    if (absenceStartDate > absenceEndDate) {
      setAbsenceErrorMsg('A data de início deve ser anterior ou igual à data de término.');
      return;
    }

    // Find the resident desk
    const userDesk = desks.find(d => d.assignedUserMatricula === absenceUserMatricula);
    if (!userDesk) {
      setAbsenceErrorMsg('Este colaborador não possui uma estação fixa cadastrada.');
      return;
    }

    // Generate dates
    const start = new Date(absenceStartDate + 'T12:00:00');
    const end = new Date(absenceEndDate + 'T12:00:00');
    const datesToAdd: string[] = [];
    const current = new Date(start);

    while (current <= end) {
      const yyyy = current.getFullYear();
      const mm = String(current.getMonth() + 1).padStart(2, '0');
      const dd = String(current.getDate()).padStart(2, '0');
      datesToAdd.push(`${yyyy}-${mm}-${dd}`);
      current.setDate(current.getDate() + 1);
    }

    const user = allUsers.find(u => u.matricula === absenceUserMatricula);
    const userName = user ? user.nome : 'Colaborador';

    // Build new absences list
    let updatedAbsences = [...absences];
    let countAdded = 0;

    datesToAdd.forEach(dateStr => {
      const exists = absences.some(a => a.deskId === userDesk.id && a.date === dateStr);
      if (!exists) {
        updatedAbsences.push({
          id: `abs_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
          deskId: userDesk.id,
          userMatricula: absenceUserMatricula,
          userName: userName,
          date: dateStr
        });
        countAdded++;
      }
    });

    if (onUpdateAbsences) {
      onUpdateAbsences(updatedAbsences);
      showNotification('success', `Ausência programada com sucesso! ${countAdded} datas liberadas para a mesa "${userDesk.name}".`);
      setIsAbsenceModalOpen(false);
      setAbsenceErrorMsg('');

      // Send simulated confirmation email
      if (user) {
        onTriggerEmail(
          user.email,
          `Programação de Ausência - Estação ${userDesk.name} Liberada`,
          `Olá ${user.nome},\n\nSua ausência programada para o período de ${absenceStartDate} até ${absenceEndDate} foi registrada com sucesso.\n\n` +
          `Sua estação fixa "${userDesk.name}" foi liberada temporariamente para que seus colegas possam reservá-la durante esses dias.\n\n` +
          `Agradecemos seu espírito de cooperação!\n\nLHG Mining`
        );
      }
    } else {
      setAbsenceErrorMsg('Erro interno ao salvar ausência programada.');
    }
  };

  const getDeskOccupancyStatusLabel = (desk: Desk) => {
    const { isAbsent, booking, hasOwner } = getDeskStatus(desk);
    if (booking) return 'OCUPADO';
    if (hasOwner) {
      if (isAbsent) return 'AUSENTE';
      return 'OCUPADO';
    }
    return 'LIVRE';
  };

  // Filter desks by occupancy status
  const filteredDesks = desks.filter(desk => {
    if (selectedOccupancyFilter !== 'TODOS') {
      const statusLabel = getDeskOccupancyStatusLabel(desk);
      if (selectedOccupancyFilter === 'LIVRE') {
        return statusLabel === 'LIVRE' || statusLabel === 'AUSENTE';
      }
      if (selectedOccupancyFilter !== statusLabel) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="space-y-6">

      {/* User Fixed Desk Status Alert (Replaced Business Rule Message Box) */}
      {currentUserOwnsActiveDesk && (
        <div className="bg-amber-50 border border-amber-100 p-3.5 rounded-2xl text-xs font-bold text-amber-800 font-mono flex items-center gap-2 shadow-2xs">
          <Briefcase className="w-4 h-4 text-[#FF6321]" /> Sua Mesa Fixa está ativa hoje. Sinalize ausência se for trabalhar em outro lugar.
        </div>
      )}

      {/* Dynamic Alerts Notification */}
      {notificationMsg && (
        <div className={`p-3.5 rounded-xl border flex items-center gap-2 text-xs font-mono transition-all ${
          notificationMsg.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
            : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {notificationMsg.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          {notificationMsg.text}
        </div>
      )}

      {/* Painel de Ações Corporativas */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-gray-800 tracking-tight flex items-center gap-1.5">
            <Building className="w-4 h-4 text-[#FF6321]" /> Gestão de Estações de Trabalho
          </h3>
          <p className="text-[11px] text-gray-500 font-mono mt-0.5">Cadastre novas posições ou programe ausências de longo prazo para colaboradores fixos.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setDeskErrorMsg('');
              setIsDeskModalOpen(true);
            }}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            id="btn-open-desk-modal"
          >
            <Plus className="w-3.5 h-3.5" /> Cadastrar Estação
          </button>
          
          <button
            onClick={() => {
              setAbsenceErrorMsg('');
              // If current user is a resident, pre-fill their matricula
              const userIsResident = desks.some(d => d.assignedUserMatricula === currentUser?.matricula);
              if (userIsResident && currentUser) {
                setAbsenceUserMatricula(currentUser.matricula);
              } else {
                setAbsenceUserMatricula('');
              }
              setAbsenceStartDate(selectedDate);
              setAbsenceEndDate(selectedDate);
              setIsAbsenceModalOpen(true);
            }}
            className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            id="btn-open-absence-modal"
          >
            <Calendar className="w-3.5 h-3.5" /> Programar Ausência
          </button>

          <button
            onClick={() => {
              setBookingErrorMsg('');
              setBookingStartDate(selectedDate);
              setBookingEndDate(selectedDate);
              setBookingStartTime('08:00');
              setBookingEndTime('18:00');
              setBookingSelectedDeskId('');
              setBookingSelectedRequesterId(currentUser?.id || '');
              setIsBookDeskModalOpen(true);
            }}
            className="px-4 py-2 bg-[#FF6321] hover:bg-[#e04f14] text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            id="btn-open-book-desk-modal"
          >
            <CalendarCheck className="w-3.5 h-3.5" /> Reservar Estação
          </button>

          <button
            onClick={() => {
              setExportReferenceDate(selectedDate);
              setIsExportModalOpen(true);
            }}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            id="btn-open-export-modal"
          >
            <Download className="w-3.5 h-3.5" /> Extrair Dados
          </button>
        </div>
      </div>

      {/* Filters Dashboard (Occupancy Only) */}
      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-gray-800 font-bold text-xs uppercase tracking-wider font-mono">
          <Filter className="w-3.5 h-3.5 text-[#FF6321]" /> Filtrar por Status de Ocupação
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'TODOS', label: 'Todas as Estações', style: 'border-gray-200 text-gray-700 bg-gray-50 hover:bg-gray-100' },
            { id: 'LIVRE', label: 'Livre para Reserva', style: 'border-emerald-200 text-emerald-800 bg-emerald-50 hover:bg-emerald-100/70' },
            { id: 'OCUPADO', label: 'Ocupado', style: 'border-slate-200 text-slate-700 bg-slate-100 hover:bg-slate-200/70' },
            { id: 'AUSENTE', label: 'Ausente (Mesa Liberada)', style: 'border-orange-200 text-orange-800 bg-orange-50 hover:bg-orange-100/70' },
          ].map(status => (
            <button
              key={status.id}
              onClick={() => setSelectedOccupancyFilter(status.id)}
              className={`text-xs px-3.5 py-1.5 rounded-xl font-semibold border transition-all cursor-pointer ${
                selectedOccupancyFilter === status.id
                  ? 'bg-[#FF6321] border-[#FF6321] text-white shadow-xs'
                  : status.style
              }`}
              id={`btn-filter-occupancy-${status.id}`}
            >
              {status.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Workstation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredDesks.map(desk => {
          const { isAbsent, booking, hasOwner } = getDeskStatus(desk);
          
          let cardStyle = '';
          let badgeText = '';
          let badgeStyle = '';
          let buttonEl = null;

          const isOccupied = !!booking || (hasOwner && !isAbsent);

          if (isOccupied) {
            cardStyle = 'border-red-200 bg-red-50/10';
            badgeText = 'Ocupada';
            badgeStyle = 'bg-red-100 text-red-800 border border-red-200 font-bold';

            buttonEl = (
              <button
                disabled
                className="w-full mt-3 py-2 bg-red-50 border border-red-100 text-red-500 font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-not-allowed opacity-75"
              >
                <CalendarOff className="w-3.5 h-3.5" /> Ocupada
              </button>
            );
          } else {
            cardStyle = 'border-emerald-300 bg-emerald-50/10';
            badgeText = 'Livre';
            badgeStyle = 'bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold';

            buttonEl = (
              <button
                onClick={() => handleBookDesk(desk)}
                className="w-full mt-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-1"
              >
                <CalendarCheck className="w-3.5 h-3.5" /> Reservar
              </button>
            );
          }

          return (
            <motion.div
              layout
              key={desk.id}
              className={`rounded-2xl border p-4 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between ${cardStyle}`}
            >
              <div>
                {/* Header card info */}
                <div className="flex items-start justify-between gap-1">
                  <div>
                    <h4 className="font-bold text-gray-800 text-sm tracking-tight flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#FF6321]" /> {desk.name}
                      {onUpdateDesks && (
                        <button
                          onClick={() => handleOpenEditDesk(desk)}
                          className="text-gray-400 hover:text-[#FF6321] transition-all cursor-pointer p-0.5"
                          title="Editar estação"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                      )}
                    </h4>
                    <p className="text-[10px] text-gray-400 font-mono mt-0.5 uppercase tracking-wide">
                      Setor: {desk.sector || 'Geral'}
                    </p>
                  </div>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-sm uppercase tracking-tight shrink-0 ${badgeStyle}`}>
                    {badgeText}
                  </span>
                </div>

                {/* Body details */}
                <div className="mt-3.5 text-xs space-y-1 bg-gray-50/50 p-2 rounded-xl">
                  {desk.assignedUserMatricula ? (
                    <div className="flex items-center gap-1 text-gray-500 text-[11px]">
                      <UserIcon className="w-3 h-3 text-gray-400" />
                      <span>Titular: <strong className="text-gray-700">{desk.assignedUserName}</strong></span>
                    </div>
                  ) : (
                    <div className="text-gray-400 text-[11px] italic">Sem titular fixo (Uso livre)</div>
                  )}
                  
                  <div className="text-gray-500 text-[10px] font-mono">
                    Status hoje: {isOccupied ? 'Ocupada' : 'Disponível'}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              {buttonEl}
            </motion.div>
          );
        })}
      </div>

      {/* Painel de Registros e Cadastros */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden mt-6">
        <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gray-50/50">
          <div>
            <h3 className="font-bold text-gray-800 text-sm tracking-tight flex items-center gap-2">
              <Building className="w-4 h-4 text-[#FF6321]" /> Registros do Sistema de Estações
            </h3>
            <p className="text-[11px] text-gray-500 font-mono mt-0.5">Consulte estações cadastradas, ausências programadas e reservas ativas.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-auto">
            <button
              onClick={() => {
                if (activeRegistryTab === 'desks') setExportDataset('desks');
                else if (activeRegistryTab === 'absences') setExportDataset('absences');
                else setExportDataset('bookings');
                setExportReferenceDate(selectedDate);
                setIsExportModalOpen(true);
              }}
              className="text-xs px-3 py-1.5 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
              title="Extrair dados das estações"
              id="btn-registry-export"
            >
              <Download className="w-3.5 h-3.5 text-emerald-700" /> Extrair Dados
            </button>

            <div className="flex bg-gray-100 rounded-xl p-1">
              <button
                onClick={() => setActiveRegistryTab('desks')}
                className={`text-xs px-3.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  activeRegistryTab === 'desks'
                    ? 'bg-white text-slate-950 shadow-2xs'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                Estações ({desks.length})
              </button>
              <button
                onClick={() => setActiveRegistryTab('absences')}
                className={`text-xs px-3.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  activeRegistryTab === 'absences'
                    ? 'bg-white text-slate-950 shadow-2xs'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                Ausências ({absences.filter(a => a.date >= selectedDate).length})
              </button>
              <button
                onClick={() => setActiveRegistryTab('bookings')}
                className={`text-xs px-3.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  activeRegistryTab === 'bookings'
                    ? 'bg-white text-[#FF6321] shadow-2xs'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                Reservas Ativas ({deskBookings.filter(db => db.status === 'confirmed' && (db.endDate || db.date) >= selectedDate).length})
              </button>
            </div>
          </div>
        </div>

        {/* Tab Contents */}
        <div className="p-4">
          {activeRegistryTab === 'desks' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 font-mono text-gray-500 font-bold">
                    <th className="p-3 pl-5">NOME DA ESTAÇÃO</th>
                    <th className="p-3">SETOR</th>
                    <th className="p-3">COLABORADOR FIXO (TITULAR)</th>
                    <th className="p-3">DISPONIBILIDADE HOJE</th>
                    <th className="p-3 text-right pr-5">AÇÕES</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-gray-700">
                  {desks.map(d => {
                    const { isAbsent, booking, hasOwner } = getDeskStatus(d);
                    return (
                      <tr key={d.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="p-3 pl-5 font-bold text-gray-900">{d.name}</td>
                        <td className="p-3 font-mono">
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-sm font-semibold text-[10px]">
                            {d.sector}
                          </span>
                        </td>
                        <td className="p-3">
                          {d.assignedUserMatricula ? (
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-gray-800">{d.assignedUserName}</span>
                              <span className="text-[10px] text-gray-400 font-mono">({d.assignedUserMatricula})</span>
                            </div>
                          ) : (
                            <span className="text-gray-400 font-mono italic">Uso Rotativo / Livre</span>
                          )}
                        </td>
                        <td className="p-3 font-mono">
                          {booking ? (
                            <span className="px-2 py-0.5 bg-red-50 text-red-700 border border-red-100 rounded-sm font-semibold text-[10px]">
                              Ocupada
                            </span>
                          ) : hasOwner && !isAbsent ? (
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 border border-slate-200 rounded-sm font-semibold text-[10px]">
                              Uso do Titular
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-sm font-semibold text-[10px]">
                              Disponível
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right pr-5">
                          <div className="flex items-center justify-end gap-2">
                            {(!booking && (!hasOwner || isAbsent)) && (
                              <button
                                onClick={() => {
                                  setBookingErrorMsg('');
                                  setBookingStartDate(selectedDate);
                                  setBookingEndDate(selectedDate);
                                  setBookingStartTime('08:00');
                                  setBookingEndTime('18:00');
                                  setBookingSelectedDeskId(d.id);
                                  setBookingSelectedRequesterId(currentUser?.id || '');
                                  setIsBookDeskModalOpen(true);
                                }}
                                className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1 border border-emerald-200"
                                title="Reservar estação"
                              >
                                <CalendarCheck className="w-3.5 h-3.5" /> Reservar
                              </button>
                            )}

                            {onUpdateDesks ? (
                              <>
                                <button
                                  onClick={() => handleOpenEditDesk(d)}
                                  className="p-1 text-gray-400 hover:text-[#FF6321] hover:bg-[#FF6321]/5 rounded-lg transition-colors cursor-pointer"
                                  title="Editar estação"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    const activeB = deskBookings.some(b => b.deskId === d.id && b.status === 'confirmed');
                                    if (activeB) {
                                      alert('Não é possível excluir uma estação com reservas ativas.');
                                      return;
                                    }
                                    if (confirm(`Deseja realmente excluir a estação "${d.name}"?`)) {
                                      onUpdateDesks(desks.filter(desk => desk.id !== d.id));
                                      showNotification('success', `Estação "${d.name}" excluída.`);
                                    }
                                  }}
                                  className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                  title="Excluir estação"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            ) : (
                              <span className="text-gray-300 font-mono text-[10px] italic">Sem permissão</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {desks.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-gray-400 text-xs font-mono">
                        Nenhuma estação cadastrada no sistema.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeRegistryTab === 'absences' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 font-mono text-gray-500 font-bold">
                    <th className="p-3 pl-5">COLABORADOR RESIDENTE</th>
                    <th className="p-3">ESTAÇÃO LIBERADA</th>
                    <th className="p-3">DATA DA AUSÊNCIA</th>
                    <th className="p-3 text-right pr-5">AÇÕES</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-gray-700">
                  {absences
                    .filter(a => a.date >= selectedDate)
                    .sort((a, b) => a.date.localeCompare(b.date))
                    .map(a => {
                      const desk = desks.find(d => d.id === a.deskId);
                      return (
                        <tr key={a.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="p-3 pl-5">
                            <div className="font-semibold text-gray-900">{a.userName}</div>
                            <div className="text-[10px] text-gray-400 font-mono">Matrícula: {a.userMatricula}</div>
                          </td>
                          <td className="p-3 font-semibold text-gray-800">
                            {desk ? desk.name : 'Mesa excluída'}
                          </td>
                          <td className="p-3 font-mono font-medium text-orange-600">
                            {a.date}
                          </td>
                          <td className="p-3 text-right pr-5">
                            {onUpdateAbsences ? (
                              <button
                                onClick={() => {
                                  if (confirm(`Deseja revogar a ausência programada de ${a.userName} para o dia ${a.date}?`)) {
                                    const updated = absences.filter(abs => abs.id !== a.id);
                                    onUpdateAbsences(updated);
                                    showNotification('success', `Ausência de ${a.userName} no dia ${a.date} foi revogada.`);
                                  }
                                }}
                                className="px-2.5 py-1 text-[10px] font-bold bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 rounded-lg transition-colors cursor-pointer"
                                title="Revogar ausência para retornar exclusividade"
                              >
                                Retomar Mesa
                              </button>
                            ) : (
                              <span className="text-gray-300 font-mono text-[10px] italic">Sem permissão</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  {absences.filter(a => a.date >= selectedDate).length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-gray-400 text-xs font-mono">
                        Nenhuma ausência futura ou hoje cadastrada.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeRegistryTab === 'bookings' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 font-mono text-gray-500 font-bold">
                    <th className="p-3 pl-5">RESERVADO POR</th>
                    <th className="p-3">ESTAÇÃO</th>
                    <th className="p-3">PERÍODO / PRAZO DE OCUPAÇÃO</th>
                    <th className="p-3">HORÁRIO</th>
                    <th className="p-3">STATUS</th>
                    <th className="p-3 text-right pr-5">AÇÕES</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-gray-700">
                  {deskBookings
                    .filter(db => db.status === 'confirmed' && (db.endDate || db.date) >= selectedDate)
                    .sort((a, b) => (a.startDate || a.date).localeCompare(b.startDate || b.date))
                    .map(db => {
                      const isOwner = currentUser && db.userMatricula === currentUser.matricula;
                      return (
                        <tr key={db.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="p-3 pl-5">
                            <div className="font-semibold text-gray-900">{db.userName}</div>
                            <div className="text-[10px] text-gray-400 font-mono">CC: {db.userCentroCusto || 'Sem CC'}</div>
                          </td>
                          <td className="p-3 font-semibold text-gray-800">{db.deskName}</td>
                          <td className="p-3 font-mono font-medium text-emerald-600">
                            {db.startDate && db.endDate ? (
                              <div className="leading-tight">
                                <div>De: {db.startDate}</div>
                                <div>Até: {db.endDate}</div>
                              </div>
                            ) : (
                              db.date
                            )}
                          </td>
                          <td className="p-3 font-mono text-gray-600">
                            {db.startTime && db.endTime ? (
                              <span>{db.startTime} - {db.endTime}</span>
                            ) : (
                              <span className="italic text-gray-400">Integral</span>
                            )}
                          </td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full font-semibold text-[10px]">
                              Confirmada
                            </span>
                          </td>
                          <td className="p-3 text-right pr-5">
                            {isOwner || (currentUser && currentUser.role === 'admin') ? (
                              <button
                                onClick={() => {
                                  const dateStr = db.startDate && db.endDate ? `${db.startDate} a ${db.endDate}` : db.date;
                                  if (confirm(`Deseja cancelar a reserva da mesa "${db.deskName}" para o período ${dateStr}?`)) {
                                    onCancelDeskBooking(db.id);
                                    onTriggerEmail(
                                      db.userEmail,
                                      `Reserva de Estação LHG Cancelada`,
                                      `Olá ${db.userName},\n\nSua reserva para a estação "${db.deskName}" no período ${dateStr} foi CANCELADA.\n\nAtenciosamente,\nLHG Mining - Gestão de Espaços`
                                    );
                                    showNotification('success', `Reserva da estação "${db.deskName}" cancelada.`);
                                  }
                                }}
                                className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                title="Cancelar reserva"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            ) : (
                              <span className="text-gray-300 font-mono text-[10px] italic">Sem permissão</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  {deskBookings.filter(db => db.status === 'confirmed' && (db.endDate || db.date) >= selectedDate).length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-gray-400 text-xs font-mono">
                        Nenhuma reserva de estação ativa encontrada.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modals area */}
      <AnimatePresence>
        {isDeskModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 shadow-2xl max-w-md w-full border border-gray-100"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
                <div>
                  <h3 className="text-base font-bold text-gray-900 tracking-tight">
                    {editingDesk ? 'Editar Estação de Trabalho' : 'Cadastrar Estação de Trabalho'}
                  </h3>
                  <p className="text-xs text-gray-500 font-mono mt-0.5">LHG Mining - Portal Corporativo</p>
                </div>
                <button 
                  type="button"
                  onClick={() => setIsDeskModalOpen(false)}
                  className="p-1 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-50 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleDeskSubmit} className="space-y-4 text-xs text-gray-700">
                {/* Error Banner */}
                {deskErrorMsg && (
                  <div className="bg-red-50 text-red-700 p-3 rounded-xl border border-red-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Dados inválidos</p>
                      <p className="text-[11px] font-mono leading-tight">{deskErrorMsg}</p>
                    </div>
                  </div>
                )}

                {/* Nome da Estação */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1 uppercase">Identificação da Mesa</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Estação 15, Mesa Lavra"
                    value={newDeskName}
                    onChange={(e) => setNewDeskName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden text-xs font-mono font-bold text-gray-800"
                    id="input-new-desk-name"
                  />
                </div>

                {/* Setor */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1 uppercase">Setor Administrativo</label>
                  <select
                    value={newDeskSector}
                    onChange={(e) => setNewDeskSector(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden text-xs font-bold text-gray-800"
                    id="select-new-desk-sector"
                  >
                    {sectors.filter(s => s !== 'TODOS').map(sec => (
                      <option key={sec} value={sec}>{sec}</option>
                    ))}
                  </select>
                </div>

                {/* Titular Fixo / Residente */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1 uppercase">Colaborador Titular Fixo (Opcional)</label>
                  <select
                    value={newDeskAssignedUserMatricula}
                    onChange={(e) => setNewDeskAssignedUserMatricula(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden text-xs font-mono text-gray-800"
                    id="select-new-desk-owner"
                  >
                    <option value="">-- Sem Titular (Uso Livre) --</option>
                    {[...allUsers].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' })).map(usr => {
                      const alreadyHasDesk = desks.find(d => d.assignedUserMatricula === usr.matricula && (!editingDesk || d.id !== editingDesk.id));
                      return (
                        <option key={usr.id} value={usr.matricula}>
                          {usr.nome} ({usr.matricula}) {alreadyHasDesk ? '⚠️ Já possui mesa' : ''}
                        </option>
                      );
                    })}
                  </select>
                  <p className="text-[10px] text-gray-400 mt-1">Colaboradores com mesa fixa titular têm preferência e podem sinalizar ausências programadas.</p>
                </div>

                <div className="flex gap-3 justify-end pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setIsDeskModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-100 font-semibold cursor-pointer text-gray-700 text-xs transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl cursor-pointer text-xs shadow-md transition-colors"
                    id="btn-submit-new-desk"
                  >
                    {editingDesk ? 'Salvar Alterações' : 'Gravar Estação'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {isAbsenceModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 shadow-2xl max-w-md w-full border border-gray-100"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
                <div>
                  <h3 className="text-base font-bold text-gray-900 tracking-tight">Ausência Programada</h3>
                  <p className="text-xs text-gray-500 font-mono mt-0.5">Liberar mesa fixa para outros colaboradores</p>
                </div>
                <button 
                  type="button"
                  onClick={() => setIsAbsenceModalOpen(false)}
                  className="p-1 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-50 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAbsenceSubmit} className="space-y-4 text-xs text-gray-700">
                {/* Error Banner */}
                {absenceErrorMsg && (
                  <div className="bg-red-50 text-red-700 p-3 rounded-xl border border-red-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Aviso importante</p>
                      <p className="text-[11px] font-mono leading-tight">{absenceErrorMsg}</p>
                    </div>
                  </div>
                )}

                {/* Colaborador Residente */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1 uppercase">Colaborador Titular</label>
                  <select
                    required
                    value={absenceUserMatricula}
                    onChange={(e) => setAbsenceUserMatricula(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden text-xs font-bold text-gray-800"
                    id="select-absence-user"
                  >
                    <option value="">-- Escolha um Titular Residente --</option>
                    {[...allUsers].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' })).map(usr => {
                      const ownedDesk = desks.find(d => d.assignedUserMatricula === usr.matricula);
                      if (!ownedDesk) return null; // only show users with fixed desks
                      return (
                        <option key={usr.id} value={usr.matricula}>
                          {usr.nome} (Mesa: {ownedDesk.name})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Data Início */}
                  <div>
                    <label className="block font-bold text-gray-700 mb-1 uppercase">Data de Início</label>
                    <input
                      type="date"
                      required
                      value={absenceStartDate}
                      onChange={(e) => setAbsenceStartDate(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden text-xs font-mono font-bold text-gray-800"
                      id="input-absence-start-date"
                    />
                  </div>

                  {/* Data Fim */}
                  <div>
                    <label className="block font-bold text-gray-700 mb-1 uppercase">Data de Término</label>
                    <input
                      type="date"
                      required
                      value={absenceEndDate}
                      onChange={(e) => setAbsenceEndDate(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden text-xs font-mono font-bold text-gray-800"
                      id="input-absence-end-date"
                    />
                  </div>
                </div>

                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/60 text-amber-800 text-[11px] leading-relaxed">
                  <span className="font-bold">O que acontece?</span> Ao programar ausência, sua estação ficará visível como <strong>"Livre para reserva"</strong> para qualquer colega do mesmo setor durante todas as datas do intervalo selecionado. Você receberá uma cópia do registro de ausência por e-mail.
                </div>

                <div className="flex gap-3 justify-end pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setIsAbsenceModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-100 font-semibold cursor-pointer text-gray-700 text-xs transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#FF6321] hover:bg-[#e04f14] text-white font-semibold rounded-xl cursor-pointer text-xs shadow-md transition-colors"
                    id="btn-submit-absence-programmed"
                  >
                    Confirmar Ausência
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {isBookDeskModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 shadow-2xl max-w-md w-full border border-gray-100"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
                <div>
                  <h3 className="text-base font-bold text-gray-900 tracking-tight">Reservar Estação de Trabalho</h3>
                  <p className="text-xs text-[#FF6321] font-mono mt-0.5">Operador: {currentUser?.nome}</p>
                </div>
                <button 
                  type="button"
                  onClick={() => setIsBookDeskModalOpen(false)}
                  className="p-1 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-50 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleBookDeskSubmit} className="space-y-4 text-xs text-gray-700">
                {/* Error Banner */}
                {bookingErrorMsg && (
                  <div className="bg-red-50 text-red-700 p-3 rounded-xl border border-red-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Aviso importante</p>
                      <p className="text-[11px] font-mono leading-tight">{bookingErrorMsg}</p>
                    </div>
                  </div>
                )}

                {/* SOLICITANTE (COLABORADOR) */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1 uppercase">Solicitante (Colaborador)</label>
                  <select
                    required
                    value={bookingSelectedRequesterId}
                    onChange={(e) => setBookingSelectedRequesterId(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden text-xs font-bold text-gray-800"
                    id="select-booking-requester"
                  >
                    <option value="" disabled>-- Selecione o Colaborador Solicitante --</option>
                    {[...allUsers].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' })).map(user => (
                      <option key={user.id} value={user.id}>
                        {user.nome} ({user.matricula} - {user.sector})
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-gray-400 mt-1">
                    Selecione o beneficiário oficial desta reserva no cadastro de colaboradores.
                  </p>
                </div>

                {/* Selecione a Estação Disponível */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1 uppercase">Selecione uma Estação Disponível</label>
                  <select
                    required
                    value={bookingSelectedDeskId}
                    onChange={(e) => setBookingSelectedDeskId(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden text-xs font-bold text-gray-800 font-mono"
                    id="select-booking-desk"
                  >
                    <option value="">-- Escolha uma Estação Livre --</option>
                    {desks.filter(desk => {
                      if (bookingStartDate && bookingEndDate) {
                        return isDeskAvailableForPeriod(desk, bookingStartDate, bookingEndDate);
                      }
                      const targetDate = bookingStartDate || selectedDate;
                      const { isAbsent, booking, hasOwner } = getDeskStatusForDate(desk, targetDate);
                      const isFreeAndUnbooked = !hasOwner && !booking;
                      const isAbsentAndUnbooked = hasOwner && isAbsent && !booking;
                      return isFreeAndUnbooked || isAbsentAndUnbooked;
                    }).map(desk => (
                      <option key={desk.id} value={desk.id}>
                        {desk.name} ({desk.sector}) {desk.assignedUserMatricula ? ' - [Ausência do Titular]' : ''}
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-gray-400 mt-1">
                    Apenas estações realmente livres ou com ausência programada declarada são exibidas para a data selecionada.
                  </p>
                </div>

                {/* Prazo de Ocupação - Início e Fim */}
                <div className="space-y-3 p-3.5 bg-slate-50 border border-slate-150 rounded-2xl">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Prazo de Ocupação (Período)</span>
                  
                  <div className="grid grid-cols-2 gap-3">
                    {/* Data Início */}
                    <div>
                      <label className="block text-[10px] font-bold text-gray-600 mb-1 uppercase">Data de Início</label>
                      <input
                        type="date"
                        required
                        value={bookingStartDate}
                        onChange={(e) => {
                          setBookingStartDate(e.target.value);
                          setBookingSelectedDeskId('');
                        }}
                        className="w-full bg-white border border-gray-200 rounded-xl p-2 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden text-xs font-mono font-bold text-gray-800"
                        id="input-booking-start-date"
                      />
                    </div>

                    {/* Data Fim */}
                    <div>
                      <label className="block text-[10px] font-bold text-gray-600 mb-1 uppercase">Data de Término</label>
                      <input
                        type="date"
                        required
                        value={bookingEndDate}
                        onChange={(e) => setBookingEndDate(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-xl p-2 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden text-xs font-mono font-bold text-gray-800"
                        id="input-booking-end-date"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {/* Horário Início */}
                    <div>
                      <label className="block text-[10px] font-bold text-gray-600 mb-1 uppercase">Hora de Início</label>
                      <input
                        type="time"
                        required
                        value={bookingStartTime}
                        onChange={(e) => setBookingStartTime(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-xl p-2 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden text-xs font-mono font-bold text-gray-800"
                        id="input-booking-start-time"
                      />
                    </div>

                    {/* Horário Fim */}
                    <div>
                      <label className="block text-[10px] font-bold text-gray-600 mb-1 uppercase">Hora de Término</label>
                      <input
                        type="time"
                        required
                        value={bookingEndTime}
                        onChange={(e) => setBookingEndTime(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-xl p-2 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden text-xs font-mono font-bold text-gray-800"
                        id="input-booking-end-time"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 justify-end pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setIsBookDeskModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-100 font-semibold cursor-pointer text-gray-700 text-xs transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#FF6321] hover:bg-[#e04f14] text-white font-semibold rounded-xl cursor-pointer text-xs shadow-md transition-colors"
                    id="btn-submit-booking-desk"
                  >
                    Confirmar Reserva
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {isMessagePopupOpen && pendingBookingData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 shadow-2xl max-w-md w-full border border-gray-100"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-orange-50 text-[#FF6321] rounded-xl">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-900 tracking-tight">Enviar Mensagem</h3>
                    <p className="text-[10px] text-gray-500 font-mono">Notificação para o Colaborador</p>
                  </div>
                </div>
                <button 
                  type="button"
                  onClick={() => {
                    setIsMessagePopupOpen(false);
                    setIsBookDeskModalOpen(true); // Back to booking modal
                  }}
                  className="p-1 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-50 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-xs text-gray-700">
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl space-y-1.5">
                  <div className="flex justify-between">
                    <span className="font-semibold text-gray-500">Destinatário:</span>
                    <span className="font-bold text-gray-800">{pendingBookingData.requester.nome}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-gray-500">Matrícula:</span>
                    <span className="font-mono text-gray-700">{pendingBookingData.requester.matricula}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-gray-500">E-mail:</span>
                    <span className="text-gray-600">{pendingBookingData.requester.email}</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-gray-700 uppercase">Mensagem de Confirmação</label>
                  <textarea
                    rows={8}
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden text-xs font-mono text-gray-800 resize-none leading-relaxed"
                    placeholder="Escreva uma mensagem personalizada para o colaborador..."
                  />
                  <p className="text-[10px] text-gray-400">
                    Você pode personalizar o texto acima antes de confirmar a reserva. O colaborador receberá esta mensagem por e-mail.
                  </p>
                </div>

                <div className="flex gap-3 justify-end pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMessagePopupOpen(false);
                      setIsBookDeskModalOpen(true); // Go back to reservation form
                    }}
                    className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-100 font-semibold cursor-pointer text-gray-700 text-xs transition-colors"
                  >
                    Voltar
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmMessageAndBook}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl cursor-pointer text-xs shadow-md transition-colors flex items-center gap-1.5"
                    id="btn-confirm-and-send-message"
                  >
                    <Check className="w-4 h-4" /> Confirmar e Enviar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Modal de Extração e Exportação de Dados das Estações */}
        {isExportModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 shadow-2xl max-w-3xl w-full border border-gray-100 max-h-[90vh] flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-2xl">
                    <FileSpreadsheet className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-900 tracking-tight">Extração de Dados das Estações</h3>
                    <p className="text-[11px] text-gray-500 font-mono">Exporte inventário, status de ocupação, reservas e ausências em CSV ou JSON.</p>
                  </div>
                </div>
                <button 
                  type="button"
                  onClick={() => setIsExportModalOpen(false)}
                  className="p-1.5 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="space-y-4 text-xs overflow-y-auto pr-1 flex-1">
                {/* 1. Escolha do Dataset */}
                <div>
                  <label className="block font-bold text-gray-700 uppercase font-mono text-[10px] tracking-wider mb-2">
                    1. Selecione o Conjunto de Dados para Extração
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      {
                        id: 'occupancy',
                        title: 'Ocupação na Data',
                        desc: 'Status detalhado de cada estação na data com titular, setor e reserva ativa.',
                        badge: `${desks.length} estações`,
                      },
                      {
                        id: 'desks',
                        title: 'Cadastro de Estações',
                        desc: 'Inventário mestre de todas as estações físicas, setores e titulares cadastrados.',
                        badge: `${desks.length} cadastradas`,
                      },
                      {
                        id: 'bookings',
                        title: 'Reservas de Estações',
                        desc: 'Histórico de todas as reservas com período, solicitante, centro de custo e status.',
                        badge: `${deskBookings.length} reservas`,
                      },
                      {
                        id: 'absences',
                        title: 'Ausências Programadas',
                        desc: 'Registro de períodos em que titulares fixos declararam ausência para liberar a mesa.',
                        badge: `${absences.length} ausências`,
                      },
                    ].map(item => {
                      const isSelected = exportDataset === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setExportDataset(item.id as any)}
                          className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                            isSelected 
                              ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-600/20' 
                              : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/50'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-gray-900 text-xs flex items-center gap-1.5">
                              {isSelected && <Check className="w-3.5 h-3.5 text-emerald-700" />}
                              {item.title}
                            </span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-semibold">
                              {item.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-500 leading-relaxed">{item.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Filtros e Parâmetros */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-gray-50/70 border border-gray-100 rounded-2xl">
                  <div>
                    <label className="block font-bold text-gray-700 uppercase font-mono text-[10px] tracking-wider mb-1">
                      Filtrar por Setor
                    </label>
                    <select
                      value={exportSectorFilter}
                      onChange={(e) => setExportSectorFilter(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-xl p-2 text-xs font-semibold text-gray-800 outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    >
                      {sectors.map(sec => (
                        <option key={sec} value={sec}>{sec === 'TODOS' ? 'Todos os Setores' : sec}</option>
                      ))}
                    </select>
                  </div>

                  {exportDataset === 'occupancy' ? (
                    <div>
                      <label className="block font-bold text-gray-700 uppercase font-mono text-[10px] tracking-wider mb-1">
                        Data de Referência da Ocupação
                      </label>
                      <input
                        type="date"
                        value={exportReferenceDate}
                        onChange={(e) => setExportReferenceDate(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-xl p-2 text-xs font-mono font-semibold text-gray-800 outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col justify-end">
                      <p className="text-[11px] text-gray-500 font-mono">
                        Exportação em lote sincronizada com o banco de dados em tempo real.
                      </p>
                    </div>
                  )}
                </div>

                {/* 3. Pré-visualização da Extração */}
                {(() => {
                  const data = getExportData();
                  return (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="font-bold text-gray-700 uppercase font-mono text-[10px] tracking-wider">
                          Pré-visualização ({data.rows.length} registros selecionados)
                        </label>
                        <span className="text-[10px] text-gray-400 font-mono">
                          Mostrando até as primeiras 4 linhas
                        </span>
                      </div>
                      <div className="border border-gray-200 rounded-2xl overflow-x-auto bg-white max-h-40">
                        <table className="w-full text-left text-[11px] border-collapse">
                          <thead className="bg-gray-50 border-b border-gray-100 font-mono text-gray-600 font-semibold sticky top-0">
                            <tr>
                              {data.headers.slice(0, 6).map((h, i) => (
                                <th key={i} className="p-2 px-3 whitespace-nowrap">{h}</th>
                              ))}
                              {data.headers.length > 6 && <th className="p-2 px-3 whitespace-nowrap text-gray-400">...mais {data.headers.length - 6} colunas</th>}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50 text-gray-700 font-mono text-[10px]">
                            {data.rows.slice(0, 4).map((row, rIdx) => (
                              <tr key={rIdx} className="hover:bg-gray-50/50">
                                {row.slice(0, 6).map((cell, cIdx) => (
                                  <td key={cIdx} className="p-2 px-3 whitespace-nowrap truncate max-w-[150px]">
                                    {String(cell)}
                                  </td>
                                ))}
                                {data.headers.length > 6 && <td className="p-2 px-3 text-gray-400">...</td>}
                              </tr>
                            ))}
                            {data.rows.length === 0 && (
                              <tr>
                                <td colSpan={7} className="p-4 text-center text-gray-400 italic">
                                  Nenhum registro encontrado para os filtros selecionados.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Footer Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100 mt-4 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyToClipboard}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 font-semibold cursor-pointer text-gray-700 text-xs transition-colors flex items-center justify-center gap-1.5"
                  title="Copiar dados tabulados para colar no Excel ou Google Sheets"
                  id="btn-copy-clipboard-export"
                >
                  {exportCopied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-700 font-bold">Copiado para Área de Transferência!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-gray-500" />
                      <span>Copiar Dados (Clipboard)</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={handleDownloadJSON}
                    className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 font-semibold cursor-pointer text-gray-700 text-xs transition-colors flex items-center justify-center gap-1.5"
                    title="Baixar arquivo JSON estruturado"
                    id="btn-download-json-export"
                  >
                    <FileText className="w-4 h-4 text-amber-600" />
                    <span>Baixar JSON</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadCSV}
                    className="flex-1 sm:flex-initial px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl cursor-pointer text-xs shadow-md transition-colors flex items-center justify-center gap-1.5"
                    title="Baixar planilha CSV com suporte nativo a acentuação para Microsoft Excel"
                    id="btn-download-csv-export"
                  >
                    <Download className="w-4 h-4" />
                    <span>Baixar Planilha CSV (Excel)</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

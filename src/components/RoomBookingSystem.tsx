import React, { useState } from 'react';
import { Room, Booking, User, SimulatedEmail } from '../types';
import { 
  Users, 
  Clock, 
  HelpCircle, 
  Plus, 
  CheckCircle, 
  AlertTriangle, 
  Trash2, 
  Mail, 
  Calendar,
  Layers,
  X,
  Info,
  Edit,
  LayoutDashboard,
  Search,
  ArrowUpDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface RoomBookingSystemProps {
  rooms: Room[];
  bookings: Booking[];
  currentUser: User | null;
  selectedDate: string;
  onAddBooking: (newBooking: Booking) => void;
  onCancelBooking: (bookingId: string) => void;
  onTriggerEmail: (to: string, subject: string, body: string) => void;
  onUpdateRooms?: (rooms: Room[]) => void;
  onUpdateBookings?: (bookings: Booking[]) => void;
  allUsers?: User[];
}

// 12 hours slots from 08:00 to 20:00
const HOUR_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', 
  '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'
];

export function isBookingActiveOnDate(booking: Booking, targetDateStr: string, rooms?: Room[]): boolean {
  if (booking.status === 'rejected') return false;
  
  const targetDate = new Date(targetDateStr + 'T00:00:00');
  const baseDate = new Date(booking.date + 'T00:00:00');
  
  if (targetDate < baseDate) return false;
  
  // Check if room rules lock weekends
  if (rooms) {
    const room = rooms.find(r => r.id === booking.roomId);
    if (room && room.rules.weekendLocked) {
      const dayOfWeek = targetDate.getDay();
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        return false;
      }
    }
  }
  
  // If no recurrence, exact date match
  if (!booking.recurrence || booking.recurrence.type === 'none') {
    return booking.date === targetDateStr;
  }
  
  // Check end date if provided
  if (booking.recurrence.endDate) {
    const end = new Date(booking.recurrence.endDate + 'T00:00:00');
    if (targetDate > end) return false;
  }
  
  const diffTime = targetDate.getTime() - baseDate.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  
  switch (booking.recurrence.type) {
    case 'daily':
    case 'custom':
      return true; // every day
    case 'weekly':
      return diffDays % 7 === 0; // same day of week (every 7 days)
    case 'monthly':
      return targetDate.getDate() === baseDate.getDate(); // same day of month
    default:
      return booking.date === targetDateStr;
  }
}

export function getDatesForBooking(booking: Booking, rooms?: Room[]): string[] {
  const dates: string[] = [];
  const baseDate = new Date(booking.date + 'T00:00:00');
  
  if (!booking.recurrence || booking.recurrence.type === 'none') {
    // Check if the single date is active (e.g., is not weekend in locked room)
    if (isBookingActiveOnDate(booking, booking.date, rooms)) {
      return [booking.date];
    }
    return [];
  }
  
  const endLimitStr = booking.recurrence.endDate || booking.date;
  const endLimitDate = new Date(endLimitStr + 'T00:00:00');
  
  // Set safety limit of 180 days to avoid performance issues
  const maxDays = 180;
  let current = new Date(baseDate);
  let count = 0;
  
  while (current <= endLimitDate && count < maxDays) {
    const yyyy = current.getFullYear();
    const mm = String(current.getMonth() + 1).padStart(2, '0');
    const dd = String(current.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;
    
    if (isBookingActiveOnDate(booking, dateStr, rooms)) {
      dates.push(dateStr);
    }
    
    current.setDate(current.getDate() + 1);
    count++;
  }
  
  return dates;
}

export function checkBookingConflict(newBooking: Booking, existingBookings: Booking[], rooms: Room[]): string | null {
  const newBookingDates = getDatesForBooking(newBooking, rooms);
  
  for (const dateStr of newBookingDates) {
    const newStart = parseInt(newBooking.startTime.split(':')[0], 10);
    const newEnd = parseInt(newBooking.endTime.split(':')[0], 10);
    
    for (const b of existingBookings) {
      if (b.id === newBooking.id) continue;
      if (b.roomId !== newBooking.roomId) continue;
      if (b.status === 'rejected') continue;
      
      if (isBookingActiveOnDate(b, dateStr, rooms)) {
        const bStart = parseInt(b.startTime.split(':')[0], 10);
        const bEnd = parseInt(b.endTime.split(':')[0], 10);
        
        if (newStart < bEnd && bStart < newEnd) {
          const formattedDate = dateStr.split('-').reverse().join('/');
          return `Conflito de horário no dia ${formattedDate}: a sala "${b.roomName}" já possui uma reserva das ${b.startTime} às ${b.endTime} por ${b.userName}.`;
        }
      }
    }
  }
  
  return null;
}

// Check if a specific hour slot (e.g. "09:00") overlaps with a booking
export function getBookingForSlot(bookings: Booking[], roomId: string, date: string, hourStr: string, rooms?: Room[]): Booking | null {
  const hourVal = parseInt(hourStr.split(':')[0], 10);
  
  for (const b of bookings) {
    if (b.roomId !== roomId) continue;
    if (!isBookingActiveOnDate(b, date, rooms)) continue;
    
    const startHour = parseInt(b.startTime.split(':')[0], 10);
    const endHour = parseInt(b.endTime.split(':')[0], 10);
    
    if (hourVal >= startHour && hourVal < endHour) {
      return b;
    }
  }
  return null;
}

export default function RoomBookingSystem({
  rooms,
  bookings,
  currentUser,
  selectedDate,
  onAddBooking,
  onCancelBooking,
  onTriggerEmail,
  onUpdateRooms,
  onUpdateBookings,
  allUsers = [],
}: RoomBookingSystemProps) {
  // Booking Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookingDate, setBookingDate] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState(rooms[0]?.id || '');
  const [startTime, setStartTime] = useState('09:00');
  const [duration, setDuration] = useState(1);
  const [peopleCount, setPeopleCount] = useState(2);
  const [reason, setReason] = useState('');
  const [participantsInput, setParticipantsInput] = useState('');
  const [recurrenceType, setRecurrenceType] = useState<'none' | 'daily' | 'weekly' | 'monthly' | 'custom'>('none');
  const [recurrenceEndDate, setRecurrenceEndDate] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedRequesterId, setSelectedRequesterId] = useState<string>('');

  // Editing state
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [activeRegistryTab, setActiveRegistryTab] = useState<'rooms' | 'bookings'>('bookings');

  // Filter & Sort states for Bookings Registry
  const [bookingFilterName, setBookingFilterName] = useState('');
  const [bookingSortDirection, setBookingSortDirection] = useState<'asc' | 'desc'>('asc');

  // Info popup for active hover slot
  const [hoveredBooking, setHoveredBooking] = useState<Booking | null>(null);
  const [hoveredPos, setHoveredPos] = useState({ x: 0, y: 0 });

  // Recurrent Booking Cancellation states
  const [cancelingBooking, setCancelingBooking] = useState<Booking | null>(null);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  // Room Registration Form States
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomCapacity, setNewRoomCapacity] = useState(10);
  const [newRoomWeekendLocked, setNewRoomWeekendLocked] = useState(false);
  const [newRoomBlocked, setNewRoomBlocked] = useState(false);
  const [newRoomItems, setNewRoomItems] = useState<string[]>([]);
  const [customItemInput, setCustomItemInput] = useState('');
  const [roomErrorMsg, setRoomErrorMsg] = useState('');

  const handleOpenEditRoom = (room: Room) => {
    setEditingRoom(room);
    setNewRoomName(room.name);
    setNewRoomCapacity(room.capacity);
    setNewRoomWeekendLocked(room.rules.weekendLocked || false);
    setNewRoomBlocked(room.blocked || false);
    setNewRoomItems(room.items || []);
    setIsRoomModalOpen(true);
  };

  const handleOpenCreateRoom = () => {
    setEditingRoom(null);
    setNewRoomName('');
    setNewRoomCapacity(10);
    setNewRoomWeekendLocked(false);
    setNewRoomBlocked(false);
    setNewRoomItems([]);
    setIsRoomModalOpen(true);
  };

  const handleOpenEditBooking = (booking: Booking) => {
    setEditingBooking(booking);
    setBookingDate(booking.date);
    setSelectedRoomId(booking.roomId);
    setStartTime(booking.startTime);
    setDuration(booking.duration);
    setPeopleCount(booking.peopleCount);
    setReason(booking.reason);
    setParticipantsInput(booking.participantEmails.join(', '));
    if (booking.recurrence) {
      setRecurrenceType(booking.recurrence.type);
      setRecurrenceEndDate(booking.recurrence.endDate || '');
    } else {
      setRecurrenceType('none');
      setRecurrenceEndDate('');
    }
    const matchingUser = allUsers.find(u => u.matricula === booking.userMatricula);
    setSelectedRequesterId(matchingUser?.id || currentUser?.id || '');
    setIsModalOpen(true);
  };

  const handleCancelOnlyThisInstance = () => {
    if (!cancelingBooking) return;
    onCancelBooking(cancelingBooking.id);
    onTriggerEmail(
      cancelingBooking.userEmail,
      `Reserva LHG Cancelada (Única Ocorrência) - ${cancelingBooking.roomName}`,
      `Olá ${cancelingBooking.userName},\n\nApenas a ocorrência do dia ${cancelingBooking.date} (das ${cancelingBooking.startTime} às ${cancelingBooking.endTime}) da sua reserva recorrente para a sala "${cancelingBooking.roomName}" foi CANCELADA.\n\nAs demais ocorrências continuam ativas.\n\nAtenciosamente,\nLHG Mining - Gestão de Espaços`
    );
    setIsCancelModalOpen(false);
    setCancelingBooking(null);
  };

  const handleCancelAllFutureInstances = () => {
    if (!cancelingBooking || !cancelingBooking.recurrence?.groupId) return;
    const targetGroupId = cancelingBooking.recurrence.groupId;
    
    if (onUpdateBookings) {
      const remaining = bookings.filter(b => !b.recurrence || b.recurrence.groupId !== targetGroupId);
      onUpdateBookings(remaining);
    } else {
      const groupBookings = bookings.filter(b => b.recurrence?.groupId === targetGroupId);
      groupBookings.forEach(gb => onCancelBooking(gb.id));
    }
    
    onTriggerEmail(
      cancelingBooking.userEmail,
      `Reserva LHG Cancelada (Série Completa) - ${cancelingBooking.roomName}`,
      `Olá ${cancelingBooking.userName},\n\nTodas as ocorrências da sua série de reserva recorrente para a sala "${cancelingBooking.roomName}" foram CANCELADAS.\n\nAtenciosamente,\nLHG Mining - Gestão de Espaços`
    );
    setIsCancelModalOpen(false);
    setCancelingBooking(null);
  };

  const handleOpenCreateBooking = () => {
    setEditingBooking(null);
    setBookingDate(selectedDate);
    setSelectedRoomId(rooms[0]?.id || '');
    setStartTime('09:00');
    setDuration(1);
    setPeopleCount(2);
    setReason('');
    setParticipantsInput('');
    setRecurrenceType('none');
    setRecurrenceEndDate('');
    setSelectedRequesterId(currentUser?.id || '');
    setIsModalOpen(true);
  };

  const DEFAULT_AMENITIES = [
    "Videoconferência",
    "Projetor",
    "Quadro Branco",
    "Televisão",
    "Ar Condicionado",
    "Cabo HDMI",
    "Wi-Fi Dedicado"
  ];

  const handleAddCustomItem = () => {
    if (customItemInput.trim()) {
      const trimmed = customItemInput.trim();
      if (!newRoomItems.includes(trimmed)) {
        setNewRoomItems(prev => [...prev, trimmed]);
      }
      setCustomItemInput('');
    }
  };

  const handleToggleItem = (item: string) => {
    setNewRoomItems(prev => 
      prev.includes(item) 
        ? prev.filter(i => i !== item) 
        : [...prev, item]
    );
  };

  const handleRoomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim()) {
      setRoomErrorMsg('O nome da sala é obrigatório.');
      return;
    }

    if (onUpdateRooms) {
      if (editingRoom) {
        const updatedRooms = rooms.map(r => r.id === editingRoom.id ? {
          ...r,
          name: newRoomName.trim(),
          capacity: newRoomCapacity,
          rules: {
            weekendLocked: newRoomWeekendLocked
          },
          blocked: newRoomBlocked,
          items: newRoomItems
        } : r);
        onUpdateRooms(updatedRooms);

        if (onUpdateBookings) {
          const updatedBookings = bookings.map(b => b.roomId === editingRoom.id ? {
            ...b,
            roomName: newRoomName.trim()
          } : b);
          onUpdateBookings(updatedBookings);
        }

        if (currentUser) {
          onTriggerEmail(
            currentUser.email,
            `Sala LHG Atualizada - ${newRoomName.trim()}`,
            `Olá ${currentUser.nome},\n\nA sala de reunião "${newRoomName.trim()}" foi atualizada no portal com sucesso.\n\nLHG Mining - Gestão de Espaços`
          );
        }
      } else {
        const newRoom: Room = {
          id: `room_${Date.now()}`,
          name: newRoomName.trim(),
          capacity: newRoomCapacity,
          rules: {
            weekendLocked: newRoomWeekendLocked
          },
          blocked: newRoomBlocked,
          items: newRoomItems
        };
        onUpdateRooms([...rooms, newRoom]);
        if (currentUser) {
          onTriggerEmail(
            currentUser.email,
            `Nova Sala LHG Cadastrada - ${newRoom.name}`,
            `Olá ${currentUser.nome},\n\nA nova sala de reunião "${newRoom.name}" com capacidade para ${newRoom.capacity} pessoas foi cadastrada com sucesso no portal.\n\nEquipamentos e itens disponíveis:\n${newRoomItems.join(', ') || 'Nenhum'}\n\nLHG Mining - Gestão de Espaços`
          );
        }
      }
    }

    // Reset Form
    setIsRoomModalOpen(false);
    setEditingRoom(null);
    setNewRoomName('');
    setNewRoomCapacity(10);
    setNewRoomWeekendLocked(false);
    setNewRoomItems([]);
    setRoomErrorMsg('');
  };

  const selectedRoom = rooms.find(r => r.id === selectedRoomId);

  // Open booking with quick select pre-fill
  const handleQuickBook = (roomId: string, hour: string) => {
    if (!currentUser) return;
    const room = rooms.find(r => r.id === roomId);
    if (room?.blocked) return;
    
    setSelectedRoomId(roomId);
    setStartTime(hour);
    setBookingDate(selectedDate);
    setSelectedRequesterId(currentUser.id);
    setIsModalOpen(true);
    setErrorMsg('');
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setErrorMsg('Identifique-se com sua matrícula antes de realizar reservas.');
      return;
    }

    const selectedRoom = rooms.find(r => r.id === selectedRoomId);
    if (!selectedRoom) {
      setErrorMsg('Selecione uma sala válida.');
      return;
    }

    if (selectedRoom.blocked) {
      setErrorMsg('Esta sala está bloqueada para manutenção ou uso estratégico.');
      return;
    }

    // Capacity validation
    if (peopleCount > selectedRoom.capacity) {
      setErrorMsg(`A capacidade máxima desta sala é de ${selectedRoom.capacity} pessoas.`);
      return;
    }

    // Check weekday lock
    const dayOfWeek = new Date(bookingDate + 'T00:00:00').getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    if (isWeekend && selectedRoom.rules.weekendLocked) {
      setErrorMsg('Esta sala é bloqueada para reservas aos finais de semana.');
      return;
    }

    // Parse timing
    const startH = parseInt(startTime.split(':')[0], 10);
    const endH = startH + duration;
    
    if (endH > 20) {
      setErrorMsg('A reserva ultrapassa o horário comercial limite (20:00).');
      return;
    }

    const endHStr = `${String(endH).padStart(2, '0')}:00`;

    // Parse participant emails
    const participantsList = participantsInput
      .split(',')
      .map(email => email.trim())
      .filter(email => email.length > 0 && email.includes('@'));

    // Resolve the selected requester (solicitante) from the dropdown, defaulting to currentUser
    const requester = allUsers.find(u => u.id === selectedRequesterId) || currentUser;

    // Create temporary booking representation to run comprehensive recurrence-aware conflict checking
    const tempBooking: Booking = {
      id: editingBooking ? editingBooking.id : `book_${Date.now()}`,
      roomId: selectedRoom.id,
      roomName: selectedRoom.name,
      userMatricula: requester.matricula,
      userName: requester.nome,
      userEmail: requester.email,
      userCentroCusto: requester.centroCusto,
      date: bookingDate,
      startTime: startTime,
      endTime: endHStr,
      duration: duration,
      peopleCount: peopleCount,
      reason: reason || 'Reunião de Trabalho LHG',
      participantEmails: participantsList,
      status: 'confirmed',
      recurrence: recurrenceType !== 'none' ? {
        type: recurrenceType,
        endDate: recurrenceEndDate || undefined
      } : undefined
    };

    const conflictError = checkBookingConflict(tempBooking, bookings, rooms);
    if (conflictError) {
      setErrorMsg(conflictError);
      return;
    }

    // Approval Flow:
    // Disregarded as requested - all bookings are automatically confirmed
    const status = 'confirmed';

    if (editingBooking) {
      if (onUpdateBookings) {
        const updated: Booking[] = bookings.map(b => b.id === editingBooking.id ? {
          ...b,
          roomId: selectedRoom.id,
          roomName: selectedRoom.name,
          userMatricula: requester.matricula,
          userName: requester.nome,
          userEmail: requester.email,
          userCentroCusto: requester.centroCusto,
          date: bookingDate,
          startTime: startTime,
          endTime: endHStr,
          duration: duration,
          peopleCount: peopleCount,
          reason: reason || 'Reunião de Trabalho LHG',
          participantEmails: participantsList,
          status: 'confirmed',
          recurrence: recurrenceType !== 'none' ? {
            type: recurrenceType,
            endDate: recurrenceEndDate || undefined
          } : undefined
        } : b);
        onUpdateBookings(updated);
        onTriggerEmail(
          requester.email,
          `Reserva LHG Atualizada - ${selectedRoom.name}`,
          `Olá ${requester.nome},\n\n` +
          `Sua reserva para a sala de reunião foi ATUALIZADA com sucesso com as seguintes informações:\n\n` +
          `=========================================\n` +
          `📝 INFORMAÇÕES DA RESERVA (ATUALIZADA)\n` +
          `=========================================\n` +
          `📍 Sala: ${selectedRoom.name} (Capacidade: ${selectedRoom.capacity} pessoas)\n` +
          `📅 Data: ${bookingDate}\n` +
          `⏰ Horário: das ${startTime} às ${endHStr} (${duration}h de duração)\n` +
          `👤 Solicitante: ${requester.nome} (${requester.matricula})\n` +
          `🏢 Centro de Custo: ${requester.centroCusto || 'Não informado'}\n` +
          `🎯 Motivo: ${reason || 'Reunião de Trabalho LHG'}\n` +
          `👥 Qtd. Pessoas: ${peopleCount} participante(s)\n` +
          `🔄 Recorrência: ${recurrenceType !== 'none' ? `${recurrenceType} (Até ${recurrenceEndDate || 'Indefinido'})` : 'Nenhuma (Única)'}\n` +
          `✉️ Convidados: ${participantsList.join(', ') || 'Nenhum'}\n` +
          `=========================================\n` +
          `Status: CONFIRMADA\n\n` +
          `LHG Mining - Gestão de Espaços`
        );
      }
    } else {
      const recurrenceGroupId = recurrenceType !== 'none' ? `group_${Date.now()}` : undefined;
      const datesToBook = getDatesForBooking(tempBooking, rooms);
      
      if (datesToBook.length === 0) {
        setErrorMsg("Não foi possível gerar datas válidas para esta reserva (ex: finais de semana bloqueados na sala selecionada).");
        return;
      }
      
      const newBookings: Booking[] = datesToBook.map((dateStr, idx) => ({
        ...tempBooking,
        id: `book_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 6)}`,
        date: dateStr,
        recurrence: recurrenceType !== 'none' ? {
          type: recurrenceType,
          endDate: recurrenceEndDate || undefined,
          groupId: recurrenceGroupId
        } : undefined
      }));
      
      if (onUpdateBookings) {
        onUpdateBookings([...bookings, ...newBookings]);
      } else {
        newBookings.forEach(nb => onAddBooking(nb));
      }

      // Trigger simulated notification emails
      const recurrenceLabel = recurrenceType !== 'none' ? `Recorrência: ${recurrenceType} (Até ${recurrenceEndDate || 'Indefinido'})` : 'Única';
      
      // Email to the reserving user
      onTriggerEmail(
        requester.email,
        `Reserva de Sala LHG - ${selectedRoom.name} - CONFIRMADA`,
        `Olá ${requester.nome},\n\n` +
        `Sua reserva para a sala de reunião foi CONFIRMADA com sucesso com as seguintes informações:\n\n` +
        `=========================================\n` +
        `📝 INFORMAÇÕES DA RESERVA\n` +
        `=========================================\n` +
        `📍 Sala: ${selectedRoom.name} (Capacidade: ${selectedRoom.capacity} pessoas)\n` +
        `📅 Data de Início: ${bookingDate}\n` +
        `⏰ Horário: das ${startTime} às ${endHStr} (${duration}h de duração)\n` +
        `👤 Solicitante: ${requester.nome} (${requester.matricula})\n` +
        `🏢 Centro de Custo: ${requester.centroCusto || 'Não informado'}\n` +
        `🎯 Motivo: ${tempBooking.reason}\n` +
        `👥 Qtd. Pessoas: ${peopleCount} participante(s)\n` +
        `🔄 Recorrência: ${recurrenceLabel}\n` +
        `📅 Datas reservadas (${datesToBook.length} ocorrências): ${datesToBook.join(', ')}\n` +
        `✉️ Convidados: ${participantsList.join(', ') || 'Nenhum'}\n` +
        `=========================================\n` +
        `Status: CONFIRMADA AUTOMATICAMENTE\n\n` +
        `LHG Mining - Gestão de Espaços`
      );

      // Email to guests
      if (participantsList.length > 0) {
        participantsList.forEach(guestEmail => {
          onTriggerEmail(
            guestEmail,
            `Convite para Reunião - ${selectedRoom.name} - LHG Mining`,
            `Olá,\n\n` +
            `Você foi convidado por ${requester.nome} para uma reunião na sala "${selectedRoom.name}".\n\n` +
            `=========================================\n` +
            `📅 Data de Início: ${bookingDate}\n` +
            `⏰ Horário: das ${startTime} às ${endHStr} (${duration}h de duração)\n` +
            `👤 Solicitante: ${requester.nome}\n` +
            `🎯 Reunião: ${tempBooking.reason}\n` +
            `🔄 Recorrência: ${recurrenceLabel}\n` +
            `📍 Local: Sala "${selectedRoom.name}"\n` +
            `=========================================\n\n` +
            `Por favor, compareça no horário marcado.\n\n` +
            `LHG Mining`
          );
        });
      }
    }

    // Reset Form
    setIsModalOpen(false);
    setEditingBooking(null);
    setReason('');
    setParticipantsInput('');
    setRecurrenceType('none');
    setRecurrenceEndDate('');
    setErrorMsg('');
  };

  const handleShowTooltip = (e: React.MouseEvent, b: Booking) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHoveredBooking(b);
    setHoveredPos({
      x: rect.left + window.scrollX,
      y: rect.top + window.scrollY - 110
    });
  };

  // Day's bookings filter
  const todaysBookings = bookings.filter(b => isBookingActiveOnDate(b, selectedDate, rooms));

  // Filter & Sort bookings for registry tab
  const filteredAndSortedBookings = [...bookings]
    .filter(b => {
      if (!bookingFilterName) return true;
      return b.userName.toLowerCase().includes(bookingFilterName.toLowerCase());
    })
    .sort((a, b) => {
      const dateA = new Date(a.date + 'T00:00:00');
      const dateB = new Date(b.date + 'T00:00:00');
      if (dateA.getTime() !== dateB.getTime()) {
        return bookingSortDirection === 'asc' 
          ? dateA.getTime() - dateB.getTime()
          : dateB.getTime() - dateA.getTime();
      }
      const timeA = parseInt(a.startTime.replace(':', ''), 10);
      const timeB = parseInt(b.startTime.replace(':', ''), 10);
      return bookingSortDirection === 'asc' ? timeA - timeB : timeB - timeA;
    });

  return (
    <div className="space-y-6">
      
      {/* Visual Status Legend */}
      <div className="bg-white rounded-2xl p-4 border border-gray-100 flex flex-wrap gap-4 items-center justify-between shadow-xs">
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded-full bg-orange-500 shadow-xs"></div>
          <span className="text-xs font-semibold text-gray-700">Confirmado</span>

          
          <div className="w-3.5 h-3.5 rounded-full bg-gray-100 border border-gray-300 ml-3"></div>
          <span className="text-xs font-semibold text-gray-700">Livre</span>
          
          <div className="w-3.5 h-3.5 rounded-full bg-slate-900 ml-3"></div>
          <span className="text-xs font-semibold text-gray-700">Sala Bloqueada</span>
        </div>

        {currentUser ? (
          <div className="flex flex-wrap gap-2">
            {onUpdateRooms && (
              <button
                onClick={handleOpenCreateRoom}
                className="bg-slate-800 hover:bg-slate-950 text-white font-semibold text-xs py-2 px-3.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                id="btn-new-room-registration"
              >
                <Plus className="w-3.5 h-3.5" /> Cadastrar Nova Sala
              </button>
            )}
            <button
              onClick={handleOpenCreateBooking}
              className="bg-[#FF6321] hover:bg-[#e04f14] text-white font-semibold text-xs py-2 px-3.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
              id="btn-new-room-booking"
            >
              <Plus className="w-3.5 h-3.5" /> Nova Reserva de Sala
            </button>
          </div>
        ) : (
          <p className="text-xs text-amber-600 bg-amber-50 px-3 py-1.5 border border-amber-100 rounded-lg flex items-center gap-1 font-mono">
            <Info className="w-3.5 h-3.5 shrink-0" /> Faça login para agendar
          </p>
        )}
      </div>

      {/* Grid of availability */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-gray-50 flex items-center justify-between">
          <h3 className="font-bold text-gray-800 text-sm tracking-tight flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#FF6321]" /> Grid de Ocupação — {selectedDate}
          </h3>
          <span className="text-[11px] text-gray-400 font-mono">Quadro Geral de Reservas e Disponibilidade</span>
        </div>

        <div 
          className="overflow-x-auto relative"
        >
          <table className="w-full min-w-[800px] border-collapse">
            <thead>
              <tr 
                className="bg-gray-50 border-b border-gray-100"
              >
                <th className="p-3.5 text-left text-xs font-bold text-gray-500 font-mono tracking-wider w-48">SALA / CAPACIDADE</th>
                {HOUR_SLOTS.map(h => (
                  <th key={h} className="p-2 text-center text-xs font-semibold text-gray-500 font-mono tracking-tight border-l border-gray-100">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rooms.map(room => (
                <tr key={room.id} className="border-b border-gray-100/60 hover:bg-gray-50/40 transition-colors">
                  <td className="p-3.5 py-4 w-48">
                    <div className="font-semibold text-gray-800 text-sm flex items-center gap-1.5">
                      {room.name}
                      {room.blocked && (
                        <span className="text-[9px] bg-slate-950 text-white font-bold px-1 py-0.5 rounded-sm">BLOQUEADA</span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5 font-mono">
                      <Users className="w-3.5 h-3.5 text-gray-400" /> Max: {room.capacity} p.
                    </div>
                    {room.items && room.items.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {room.items.map(item => (
                          <span key={item} className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-md font-sans">
                            {item}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 mt-2 pt-1 border-t border-dashed border-gray-100">
                      <button
                        onClick={() => handleOpenEditRoom(room)}
                        className="text-[10px] text-slate-500 hover:text-[#FF6321] hover:underline flex items-center gap-1 font-bold transition-all cursor-pointer"
                        title="Editar especificações desta sala"
                      >
                        <Edit className="w-3 h-3 text-[#FF6321]" /> Editar Sala
                      </button>
                    </div>
                  </td>
                  
                  {HOUR_SLOTS.map(hour => {
                    if (room.blocked) {
                      return (
                        <td key={hour} className="p-1 border-l border-gray-100">
                          <div 
                            className="h-9 bg-slate-900 rounded-lg flex items-center justify-center text-slate-500 cursor-not-allowed text-xs"
                            title="Sala bloqueada para manutenção ou uso estratégico"
                          >
                            ×
                          </div>
                        </td>
                      );
                    }

                    const booking = getBookingForSlot(bookings, room.id, selectedDate, hour, rooms);
                    
                    if (booking) {
                      const isOwner = currentUser && booking.userMatricula === currentUser.matricula;
                      return (
                        <td key={hour} className="p-1 border-l border-gray-100">
                          <div
                            onMouseEnter={(e) => handleShowTooltip(e, booking)}
                            onMouseLeave={() => setHoveredBooking(null)}
                            onClick={(e) => handleShowTooltip(e, booking)}
                            className={`h-9 rounded-lg flex flex-col items-center justify-center cursor-pointer transition-all hover:scale-[1.03] shadow-2xs relative ${
                              booking.status === 'confirmed' 
                                ? 'bg-[#FF6321] text-white hover:bg-[#e04f14]' 
                                : 'bg-amber-400 text-amber-950 hover:bg-amber-500'
                            }`}
                          >
                            <span className="text-[10px] font-bold tracking-tight text-center leading-none truncate px-1 max-w-full">
                              {booking.userName.split(' ')[0]}
                            </span>
                            {booking.recurrence && booking.recurrence.type !== 'none' && (
                              <Layers className="w-2.5 h-2.5 mt-0.5" />
                            )}
                          </div>
                        </td>
                      );
                    }

                    // Slot is free
                    return (
                      <td key={hour} className="p-1 border-l border-gray-100">
                        <button
                          onClick={() => handleQuickBook(room.id, hour)}
                          disabled={!currentUser}
                          className={`h-9 w-full bg-gray-50/50 hover:bg-emerald-50 rounded-lg border border-dashed border-gray-200 hover:border-emerald-300 transition-all flex items-center justify-center text-gray-300 hover:text-emerald-600 font-mono text-[11px] ${
                            !currentUser ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                          }`}
                          title={currentUser ? "Clique para reservar este horário" : "Faça login com matrícula para agendar"}
                        >
                          +
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Popover Tooltip for Bookings */}
      {hoveredBooking && (
        <div 
          className="fixed z-50 w-64 bg-slate-900 text-white rounded-xl p-3.5 shadow-xl border border-slate-800 text-xs transition-opacity duration-150 flex flex-col gap-1.5"
          style={{ top: `${hoveredPos.y}px`, left: `${hoveredPos.x}px` }}
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
            <span className="font-bold text-[#FF6321]">{hoveredBooking.roomName}</span>
            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-sm ${
              hoveredBooking.status === 'confirmed' ? 'bg-emerald-500/25 text-emerald-400' : 'bg-amber-500/25 text-amber-400'
            }`}>
              {hoveredBooking.status === 'confirmed' ? 'CONFIRMADO' : 'PENDENTE'}
            </span>
          </div>
          <div>
            <p className="font-semibold text-gray-200">Reunião: <span className="text-white font-normal">{hoveredBooking.reason}</span></p>
            <p className="font-semibold text-gray-200">Por: <span className="text-white font-normal">{hoveredBooking.userName} ({hoveredBooking.userMatricula})</span></p>
            <p className="font-semibold text-gray-200">Horário: <span className="text-white font-normal font-mono">{hoveredBooking.startTime} - {hoveredBooking.endTime}</span></p>
            <p className="font-semibold text-gray-200">CC: <span className="text-white font-normal font-mono">{hoveredBooking.userCentroCusto || 'Não Definido'}</span></p>
            {hoveredBooking.recurrence && hoveredBooking.recurrence.type !== 'none' && (
              <p className="font-semibold text-amber-400 flex items-center gap-1 mt-1 font-mono text-[10px]">
                <Layers className="w-3 h-3" /> Recorrência: {hoveredBooking.recurrence.type}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Dynamic Management Panel / CRUD for Rooms and Bookings */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-gray-50 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <LayoutDashboard className="w-4 h-4 text-[#FF6321]" />
            <h3 className="font-bold text-gray-800 text-sm tracking-tight">
              Painel de Gerenciamento Integrado (CRUD)
            </h3>
          </div>
          
          <div className="flex bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveRegistryTab('bookings')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeRegistryTab === 'bookings'
                  ? 'bg-white text-slate-800 shadow-2xs'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <Clock className="w-3.5 h-3.5" /> Reservas Ativas ({bookings.length})
            </button>
            <button
              onClick={() => setActiveRegistryTab('rooms')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeRegistryTab === 'rooms'
                  ? 'bg-white text-slate-800 shadow-2xs'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> Salas Cadastradas ({rooms.length})
            </button>
          </div>
        </div>

        {activeRegistryTab === 'bookings' ? (
          <div>
            {/* Filter and Sort Toolbar */}
            <div className="bg-slate-50/60 p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="relative w-full sm:max-w-xs">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Search className="h-3.5 w-3.5 text-gray-400" />
                </span>
                <input
                  type="text"
                  placeholder="Filtrar por nome do solicitante..."
                  value={bookingFilterName}
                  onChange={(e) => setBookingFilterName(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl py-2 pl-9 pr-8 text-xs focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden font-medium text-gray-700 placeholder-gray-400 shadow-3xs"
                  id="search-solicitante-input"
                />
                {bookingFilterName && (
                  <button
                    onClick={() => setBookingFilterName('')}
                    className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto shrink-0 text-xs">
                <span className="text-gray-500 font-mono text-[10px] uppercase font-bold">Ordenação por data:</span>
                <button
                  onClick={() => setBookingSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')}
                  className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-xl px-3 py-2 text-slate-700 hover:bg-gray-50 font-extrabold shadow-3xs cursor-pointer"
                  id="toggle-sort-date-btn"
                >
                  <ArrowUpDown className="w-3.5 h-3.5 text-[#FF6321]" />
                  {bookingSortDirection === 'asc' ? 'Mais Antigas → Mais Recentes' : 'Mais Recentes → Mais Antigas'}
                </button>
              </div>
            </div>

            {bookings.length === 0 ? (
              <div className="p-10 text-center text-gray-400 text-xs font-mono">
                Nenhuma reserva futura ou ativa cadastrada.
              </div>
            ) : filteredAndSortedBookings.length === 0 ? (
              <div className="p-10 text-center text-gray-400 text-xs font-mono">
                Nenhuma reserva encontrada para o filtro "{bookingFilterName}".
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 font-mono text-gray-500 font-bold">
                      <th className="p-3 pl-5">SALA</th>
                      <th className="p-3">DATA & HORÁRIO</th>
                      <th className="p-3">RESPONSÁVEL / CC</th>
                      <th className="p-3">REUNIÃO / PARTICIPANTES</th>
                      <th className="p-3 text-center">STATUS</th>
                      <th className="p-3 text-right pr-5">AÇÕES</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-gray-700">
                    {filteredAndSortedBookings.map(b => {
                      const isOwner = currentUser && b.userMatricula === currentUser.matricula;
                      const isPrivileged = currentUser && (currentUser.role === 'admin' || currentUser.role === 'coordinator');
                      
                      return (
                        <tr key={b.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="p-3 pl-5 font-bold text-gray-800">{b.roomName}</td>
                          <td className="p-3 font-mono font-medium text-[#FF6321]">
                            <div className="font-bold">{b.date}</div>
                            <div>{b.startTime} - {b.endTime} ({b.duration}h)</div>
                          </td>
                          <td className="p-3">
                            <div className="font-semibold text-gray-900">{b.userName}</div>
                            <div className="text-[10px] text-gray-500 font-mono">{b.userCentroCusto || 'Sem CC'}</div>
                          </td>
                          <td className="p-3">
                            <div className="font-medium text-gray-800 max-w-xs truncate" title={b.reason}>{b.reason}</div>
                            {b.participantEmails.length > 0 && (
                              <div className="text-[10px] text-gray-500 font-mono truncate max-w-xs" title={b.participantEmails.join(', ')}>
                                Convidados: {b.participantEmails.join(', ')}
                              </div>
                            )}
                            {b.recurrence && b.recurrence.type !== 'none' && (
                              <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 text-[9px] font-bold px-1.5 py-0.5 rounded-sm border border-amber-200 mt-1 font-mono uppercase">
                                <Layers className="w-2.5 h-2.5" /> RECORRENTE ({b.recurrence.type})
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-center">
                            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                              b.status === 'confirmed' 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}>
                              {b.status === 'confirmed' ? 'Confirmado' : 'Aguardando Aprovação'}
                            </span>
                          </td>
                          <td className="p-3 text-right pr-5">
                            <div className="flex justify-end gap-1.5">
                              {(isOwner || isPrivileged) && (
                                <button
                                  onClick={() => handleOpenEditBooking(b)}
                                  className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                                  title="Editar reserva"
                                  id={`btn-edit-booking-${b.id}`}
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {(isOwner || isPrivileged) ? (
                                <button
                                  onClick={() => {
                                    if (b.recurrence?.groupId) {
                                      setCancelingBooking(b);
                                      setIsCancelModalOpen(true);
                                    } else {
                                      onCancelBooking(b.id);
                                      onTriggerEmail(
                                        b.userEmail,
                                        `Reserva LHG Cancelada - ${b.roomName}`,
                                        `Olá ${b.userName},\n\nSua reserva para a "${b.roomName}" no dia ${b.date} das ${b.startTime} às ${b.endTime} foi CANCELADA.\n\nAtenciosamente,\nLHG Mining - Gestão de Espaços`
                                      );
                                    }
                                  }}
                                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                  title="Excluir/Cancelar reserva"
                                  id={`btn-cancel-booking-${b.id}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <span className="text-gray-300 font-mono text-[10px] italic">Sem permissão</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 font-mono text-gray-500 font-bold">
                    <th className="p-3 pl-5">NOME DA SALA</th>
                    <th className="p-3">CAPACIDADE</th>
                    <th className="p-3">BLOQUEIO FIM DE SEMANA</th>
                    <th className="p-3">EQUIPAMENTOS / ITENS</th>
                    <th className="p-3 text-right pr-5">AÇÕES</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-gray-700">
                  {rooms.map(r => {
                    const isPrivileged = true;
                    return (
                      <tr key={r.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="p-3 pl-5">
                          <div className="font-bold text-gray-800 flex items-center gap-1.5">
                            {r.name}
                            {r.blocked && (
                              <span className="bg-red-50 text-red-700 text-[8px] font-bold px-1.5 py-0.5 rounded-sm border border-red-200 uppercase font-mono">
                                Bloqueada
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-3 font-mono font-semibold text-slate-700">
                          {r.capacity} pessoas
                        </td>
                        <td className="p-3">
                          <span className={`inline-flex items-center gap-1 font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-sm ${
                            r.rules.weekendLocked
                              ? 'bg-red-50 text-red-600 border border-red-100'
                              : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                          }`}>
                            {r.rules.weekendLocked ? 'SIM' : 'NÃO'}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1">
                            {r.items && r.items.length > 0 ? (
                              r.items.map(it => (
                                <span key={it} className="bg-slate-50 text-slate-600 text-[10px] px-2 py-0.5 rounded-md border border-slate-200/40">
                                  {it}
                                </span>
                              ))
                            ) : (
                              <span className="text-gray-400 italic">Sem itens</span>
                            )}
                          </div>
                        </td>
                        <td className="p-3 text-right pr-5">
                          <div className="flex justify-end gap-1.5">
                            {isPrivileged ? (
                              <>
                                <button
                                  onClick={() => handleOpenEditRoom(r)}
                                  className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                                  title="Editar sala"
                                  id={`btn-edit-room-${r.id}`}
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (onUpdateRooms) {
                                      onUpdateRooms(rooms.filter(room => room.id !== r.id));
                                    }
                                  }}
                                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                  title="Excluir sala"
                                  id={`btn-delete-room-${r.id}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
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
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* 🔄 RECURRENCE CANCEL OPTIONS MODAL */}
      <AnimatePresence>
        {isCancelModalOpen && cancelingBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 shadow-2xl max-w-md w-full border border-gray-150 overflow-hidden"
              id="recurrence-cancel-modal"
            >
              <div className="flex items-center gap-3 border-b border-gray-100 pb-4 mb-5">
                <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-600 shrink-0">
                  <AlertTriangle className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
                    Cancelar Reserva Recorrente
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">Série vinculada por código de grupo</p>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-2xl text-xs space-y-1.5">
                  <p className="text-slate-500 font-medium">Você está cancelando a reserva da sala:</p>
                  <p className="font-extrabold text-slate-800">{cancelingBooking.roomName}</p>
                  <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-150 text-[11px] font-mono">
                    <div>
                      <span className="text-[9px] text-slate-400 block uppercase">Data Selecionada</span>
                      <span className="font-bold text-slate-700">{cancelingBooking.date.split('-').reverse().join('/')}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 block uppercase">Horário</span>
                      <span className="font-bold text-slate-700">{cancelingBooking.startTime} - {cancelingBooking.endTime}</span>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Esta reserva pertence a uma série recorrente (<strong>{cancelingBooking.recurrence?.type === 'daily' ? 'Diária' : cancelingBooking.recurrence?.type === 'weekly' ? 'Semanal' : 'Mensal'}</strong>). Como deseja proceder com a exclusão?
                </p>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleCancelOnlyThisInstance}
                  className="w-full py-3 px-4 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-extrabold text-xs rounded-2xl transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-2xs"
                  id="btn-cancel-only-instance"
                >
                  <Trash2 className="w-3.5 h-3.5 text-amber-700" /> Cancelar Apenas esta Ocorrência ({cancelingBooking.date.split('-').reverse().join('/')})
                </button>

                <button
                  type="button"
                  onClick={handleCancelAllFutureInstances}
                  className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-2xl transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-md shadow-red-500/10"
                  id="btn-cancel-all-series"
                >
                  <Layers className="w-3.5 h-3.5 text-white" /> Cancelar TODAS as Ocorrências desta Série
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsCancelModalOpen(false);
                    setCancelingBooking(null);
                  }}
                  className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-2xl transition-all cursor-pointer text-center"
                >
                  Voltar / Desistir
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Booking Form Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-gray-100"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
                <div>
                  <h3 className="text-base font-bold text-gray-900 tracking-tight">
                    {editingBooking ? 'Editar Reserva de Sala' : 'Solicitar Reserva de Sala'}
                  </h3>
                  <p className="text-xs text-gray-500 font-mono mt-0.5">Operador: {currentUser?.nome}</p>
                </div>
                <button 
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingBooking(null);
                  }}
                  className="p-1 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-50 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleBookingSubmit} className="space-y-4 text-xs text-gray-700">
                
                {/* Error Banner */}
                {errorMsg && (
                  <div className="bg-red-50 text-red-700 p-3 rounded-xl border border-red-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Ocorreu um problema</p>
                      <p className="text-[11px] font-mono leading-tight">{errorMsg}</p>
                    </div>
                  </div>
                )}

                {/* Solicitante Dropdown */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1">SOLICITANTE (COLABORADOR)</label>
                  <select
                    value={selectedRequesterId}
                    onChange={(e) => setSelectedRequesterId(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden font-semibold"
                    id="form-select-requester"
                  >
                    <option value="" disabled>Selecione o colaborador...</option>
                    {[...allUsers].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' })).map(user => (
                      <option key={user.id} value={user.id}>
                        {user.nome} ({user.matricula} - {user.sector})
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-gray-400 mt-1">
                    Selecione o colaborador que será o solicitante oficial e beneficiário desta reserva.
                  </p>
                </div>

                {/* Data do Agendamento */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-gray-500" /> DATA DO AGENDAMENTO
                  </label>
                  <input
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden font-semibold font-mono text-gray-800"
                    id="form-input-booking-date"
                    required
                  />
                  <p className="text-[10px] text-gray-400 mt-1">
                    Insira a data em que a sala será reservada.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Sala */}
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">SALA DE REUNIÃO</label>
                    <select
                      value={selectedRoomId}
                      onChange={(e) => setSelectedRoomId(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden font-semibold"
                      id="form-select-room"
                    >
                      {rooms.map(r => (
                        <option key={r.id} value={r.id} disabled={r.blocked}>
                          {r.name} (Max {r.capacity}p) {r.blocked ? '[BLOQUEADA]' : ''}
                        </option>
                      ))}
                    </select>
                    {selectedRoom && selectedRoom.items && selectedRoom.items.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        <span className="text-[9px] text-gray-400 font-bold block w-full uppercase">Recursos:</span>
                        {selectedRoom.items.map(item => (
                          <span key={item} className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">
                            {item}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Horário de Início */}
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">HORÁRIO DE INÍCIO</label>
                    <select
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden font-mono"
                      id="form-select-starttime"
                    >
                      {HOUR_SLOTS.map(h => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Duração */}
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">DURAÇÃO (HORAS)</label>
                    <select
                      value={duration}
                      onChange={(e) => setDuration(parseInt(e.target.value, 10))}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden font-semibold"
                      id="form-select-duration"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map(d => (
                        <option key={d} value={d}>{d}h {d > 2 ? '⚠️ (Requer Aprovação)' : ''}</option>
                      ))}
                    </select>
                  </div>

                  {/* Participantes */}
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">QUANTIDADE DE PESSOAS</label>
                    <input
                      type="number"
                      min={1}
                      max={15}
                      value={peopleCount}
                      onChange={(e) => setPeopleCount(parseInt(e.target.value, 10))}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden font-mono"
                      id="form-input-peoplecount"
                    />
                  </div>
                </div>

                {/* Recorrência */}
                <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-3">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">RECORRÊNCIA</label>
                    <select
                      value={recurrenceType}
                      onChange={(e) => setRecurrenceType(e.target.value as any)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden font-semibold"
                      id="form-select-recurrence"
                    >
                      <option value="none">Único (Sem Recorrência)</option>
                      <option value="daily">Diário (Ativo)</option>
                      <option value="weekly">Semanal (Ativo)</option>
                      <option value="monthly">Mensal (Ativo)</option>
                    </select>
                  </div>

                  {recurrenceType !== 'none' && (
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">RECORRENTE ATÉ</label>
                      <input
                        type="date"
                        value={recurrenceEndDate}
                        onChange={(e) => setRecurrenceEndDate(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden font-mono"
                        required
                        id="form-input-recurrence-end"
                      />
                    </div>
                  )}
                </div>

                {/* Motivo Reunião */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1">MOTIVO DA REUNIÃO</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Alinhamento de Lavra Semanal"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden text-xs"
                    id="form-input-reason"
                  />
                </div>

                {/* E-mails dos convidados */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1 flex items-center justify-between">
                    <span>E-MAILS DOS CONVIDADOS</span>
                    <span className="text-[10px] text-gray-400 font-normal">Separados por vírgula</span>
                  </label>
                  <textarea
                    placeholder="exemplo1@lhgmining.com.br, exemplo2@lhgmining.com.br"
                    value={participantsInput}
                    onChange={(e) => setParticipantsInput(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden text-xs font-mono h-16"
                    id="form-textarea-participants"
                  />
                </div>

                {/* Live notice based on inputs */}
                <div className="py-2 px-3 bg-gray-50 rounded-xl flex items-center justify-between">
                  <span className="font-semibold text-gray-500">Fluxo estimado:</span>
                  <span className="font-bold uppercase tracking-wider text-[10px] text-emerald-600">
                    ✅ CONFIRMADO AUTOMATICAMENTE
                  </span>
                </div>

                <div className="flex gap-3 justify-end pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      setEditingBooking(null);
                    }}
                    className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-100 font-semibold cursor-pointer text-gray-700 text-xs transition-colors"
                  >
                    Voltar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#FF6321] hover:bg-[#e04f14] text-white font-semibold rounded-xl cursor-pointer text-xs shadow-md shadow-[#FF6321]/10 transition-colors"
                    id="btn-submit-booking-confirm"
                  >
                    {editingBooking ? 'Salvar Alterações' : 'Confirmar Agendamento'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {isRoomModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-gray-100"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
                <div>
                  <h3 className="text-base font-bold text-gray-900 tracking-tight">
                    {editingRoom ? 'Editar Sala de Reunião' : 'Cadastrar Nova Sala de Reunião'}
                  </h3>
                  <p className="text-xs text-gray-500 font-mono mt-0.5">LHG Mining - Controle de Ativos Físicos</p>
                </div>
                <button 
                  type="button"
                  onClick={() => {
                    setIsRoomModalOpen(false);
                    setEditingRoom(null);
                  }}
                  className="p-1 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-50 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleRoomSubmit} className="space-y-4 text-xs text-gray-700">
                
                {/* Error Banner */}
                {roomErrorMsg && (
                  <div className="bg-red-50 text-red-700 p-3 rounded-xl border border-red-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Dados inválidos</p>
                      <p className="text-[11px] font-mono leading-tight">{roomErrorMsg}</p>
                    </div>
                  </div>
                )}

                {/* Nome */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1 uppercase">Nome da Sala</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Sala Itabirito, Sala Mariana"
                    value={newRoomName}
                    onChange={(e) => setNewRoomName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden text-xs"
                    id="reg-room-name"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {/* Capacidade */}
                  <div>
                    <label className="block font-bold text-gray-700 mb-1 uppercase">Capacidade</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={newRoomCapacity}
                      onChange={(e) => setNewRoomCapacity(parseInt(e.target.value, 10) || 1)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden font-mono text-xs"
                      id="reg-room-capacity"
                    />
                  </div>

                  {/* Bloqueio Fim de Semana */}
                  <div>
                    <label className="block font-bold text-gray-700 mb-1 uppercase">Fim de Semana</label>
                    <select
                      value={newRoomWeekendLocked ? "true" : "false"}
                      onChange={(e) => setNewRoomWeekendLocked(e.target.value === "true")}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden font-semibold text-xs text-gray-700"
                      id="reg-room-weekend"
                    >
                      <option value="false">Livre</option>
                      <option value="true">Bloquear</option>
                    </select>
                  </div>

                  {/* Status Geral */}
                  <div>
                    <label className="block font-bold text-gray-700 mb-1 uppercase">Status Geral</label>
                    <select
                      value={newRoomBlocked ? "true" : "false"}
                      onChange={(e) => setNewRoomBlocked(e.target.value === "true")}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden font-semibold text-xs text-gray-700"
                      id="reg-room-blocked"
                    >
                      <option value="false">Ativa</option>
                      <option value="true">Bloqueada</option>
                    </select>
                  </div>
                </div>

                {/* Itens Disponíveis checklist */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1.5 uppercase">Itens e Recursos Disponíveis</label>
                  <div className="grid grid-cols-2 gap-2 bg-gray-50 p-3 rounded-xl border border-gray-200/60">
                    {DEFAULT_AMENITIES.map(amenity => {
                      const isChecked = newRoomItems.includes(amenity);
                      return (
                        <label key={amenity} className="flex items-center gap-2 cursor-pointer py-1 select-none">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleItem(amenity)}
                            className="rounded border-gray-300 text-[#FF6321] focus:ring-[#FF6321]/20"
                          />
                          <span className="text-[11px] text-gray-600 font-medium">{amenity}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Adicionar Item Customizado */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1 uppercase">Outro Item Personalizado</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Ex: Frigobar, Lousa Interativa"
                      value={customItemInput}
                      onChange={(e) => setCustomItemInput(e.target.value)}
                      className="flex-1 bg-gray-50 border border-gray-200 rounded-xl p-2 focus:ring-2 focus:ring-[#FF6321]/20 focus:border-[#FF6321] outline-hidden text-xs"
                      id="reg-room-custom-item"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomItem}
                      className="bg-slate-800 hover:bg-slate-900 text-white px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Adicionar
                    </button>
                  </div>
                  {newRoomItems.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {newRoomItems.map(item => (
                        <span key={item} className="inline-flex items-center gap-1 bg-[#F1F5F9] text-slate-700 font-medium px-2 py-0.5 rounded-md text-[10px]">
                          {item}
                          <button
                            type="button"
                            onClick={() => handleToggleItem(item)}
                            className="text-slate-400 hover:text-red-500 font-bold ml-1 text-[11px]"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-3 justify-end pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => {
                      setIsRoomModalOpen(false);
                      setEditingRoom(null);
                    }}
                    className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-100 font-semibold cursor-pointer text-gray-700 text-xs transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#FF6321] hover:bg-[#e04f14] text-white font-semibold rounded-xl cursor-pointer text-xs shadow-md shadow-[#FF6321]/10 transition-colors"
                    id="btn-reg-room-submit"
                  >
                    {editingRoom ? 'Salvar Alterações' : 'Gravar Nova Sala'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

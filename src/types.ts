export interface User {
  id: string;
  matricula: string;
  nome: string;
  email: string;
  centroCusto: string; // Ex: "1000 - Administrativo"
  sector: string; // Ex: "Engenharia", "Planejamento", "Operações", "Administrativo", "Recursos Humanos"
  role: 'user' | 'coordinator' | 'admin';
  telefone?: string; // Telefone do colaborador
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
  rules: {
    weekendLocked: boolean;
  };
  blocked: boolean;
  items?: string[];
}

export interface Booking {
  id: string;
  roomId: string;
  roomName: string;
  userMatricula: string;
  userName: string;
  userEmail: string;
  userCentroCusto: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  duration: number; // in hours
  peopleCount: number;
  reason: string;
  participantEmails: string[];
  status: 'pending' | 'confirmed' | 'rejected';
  rejectionReason?: string;
  recurrence?: {
    type: 'none' | 'daily' | 'weekly' | 'monthly' | 'custom';
    endDate?: string;
    groupId?: string;
  };
}

export interface Desk {
  id: string;
  name: string; // Ex: "Estação 01"
  assignedUserMatricula?: string; // Colaborador fixo se houver
  assignedUserName?: string;
  sector?: string; // Ex: "Engenharia"
}

export interface DeskAbsence {
  id: string;
  deskId: string;
  userMatricula: string;
  userName: string;
  date: string; // YYYY-MM-DD
}

export interface DeskBooking {
  id: string;
  deskId: string;
  deskName: string;
  userMatricula: string;
  userName: string;
  userEmail: string;
  userCentroCusto: string;
  date: string; // YYYY-MM-DD
  status: 'confirmed' | 'cancelled';
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
}

export interface SimulatedEmail {
  id: string;
  to: string;
  subject: string;
  body: string;
  timestamp: string; // ISO string
}

import { User, Room, Desk, Booking, DeskAbsence, DeskBooking, SimulatedEmail } from './types';
import { COLLABORATORS } from './collaborators_data';

// Centros de Custo (CC)
export const INITIAL_CENTROS_CUSTO = [
  "19987 - PRESIDENCIA",
  "21860 - FMM - FUNDO DA MARINHA MERCANTE",
  "21331 - CRÉDITO TRIBUTÁRIO",
  "20535 - GERÊNCIA CONTROLADORIA",
  "22026 - ESCRITÓRIO MINING",
  "20537 - GERENCIA ADM. CONTROLE",
  "20539 - SEGURANÇA PATRIMONIAL",
  "20540 - ALMOXARIFADO",
  "20541 - FATURAMENTO",
  "22017 - POSTOS DE COMBUSTÍVEIS",
  "22154 - DAÇÃO COMBUSTÍVEIS",
  "20548 - FACILITIES ADMINISTRATIVO",
  "20538 - TECNOLOGIA DA INFORMACAO",
  "22024 - GERÊNCIA TRIBUTÁRIA",
  "24690 - CONTABILIDADE",
  "24714 - DIRETORIA ADM.CONTROLE",
  "20420 - DIRETORIA COMERCIAL",
  "22031 - PESQUISA E DESENVOLVIMENTO",
  "20552 - GERENCIA DE LOGISTICA ME",
  "20425 - DIRETORIA GENTE E GESTAO",
  "20606 - TREINAMENTO E DESENVOLVIMENTO",
  "20609 - ADMINISTRAÇÃO DE RH",
  "20545 - GERÊNCIA RH - UNIDADE",
  "20546 - RESTAURANTE",
  "20549 - JOVEM APRENDIZ",
  "20607 - RECRUTAMENTO",
  "20547 - SEGURANÇA DO TRABALHO",
  "20613 - SAÚDE DO TRABALHO",
  "22015 - EMERGÊNCIA",
  "24130 - CFO - CENTRO DE FORMAÇÃO DE OPERADORES",
  "24961 - PROJETO INTEGRA +",
  "20427 - DIRETORIA JURÍDICA",
  "21684 - INTEGRIDADE",
  "20426 - DIRETORIA SUPPLY CHAIN",
  "20550 - GERENCIA SUPRIMENTOS",
  "21794 - J&F MINING",
  "21468 - GERENCIA DE LOGISTICA MI",
  "21735 - FROTA PRÓPRIA TRANSPORTE PORTO",
  "20551 - GERENCIA LOGISTICA OPERAÇÕES PORTUARIAS",
  "20645 - EXPEDIÇÃO PATIO MSC",
  "22016 - EXPEDICAO PATIO URU",
  "23159 - GERENCIA LOGISTICA NACIONAL",
  "23285 - PENEIRAMENTO PGC",
  "21856 - EXPANSÃO FROTA RIO PARANÁ",
  "21857 - PENEIRAMENTO PÁTIO URU",
  "23283 - PENEIRAMENTO PATIO MSC",
  "21232 - BARCO URUCUM",
  "21726 - BARCO HERACLITO",
  "22108 - BARCAÇAS LHG A",
  "22665 - REBOCADOR DON RAUL",
  "23237 - GERÊNCIA ADMINISTRAÇÃO EBN BR",
  "24524 - ABASTECIMENTO TERCEIRO TBN",
  "24703 - BARCO PUERTO SALGAR",
  "24704 - BARCO MOMPOX",
  "24705 - BARCO CANTAGALO",
  "24706 - BARCO SOLEDAD",
  "24954 - LOCAÇÃO DE FROTA LOGÍSTICA",
  "25049 - MANUTENÇÃO ESTRADA PORTOS TERCEIROS",
  "25009 - BARCAÇAS LHG B",
  "20556 - DIRETORIA DE OPERAÇÕES",
  "22999 - NOVOS PROJETOS PRODUÇÃO",
  "20558 - GEOLOGIA E GEOTECNIA",
  "20559 - PLANEJAMENTO DE MINA",
  "20560 - MONITORAMENTO DE BARRAGENS",
  "20568 - EXTRAÇÃO MMN",
  "20569 - BENEFICIAMENTO UMIDO MMN - USINA 03",
  "23981 - CD PINDAMONHANGABA",
  "23982 - CD PEDRO LEOPOLDO",
  "20570 - INFRAESTRUTURA MMN",
  "20571 - MANUTENÇÃO TRANSPORTE MMN",
  "20572 - GERENCIA DE OPERAÇÕES MMN",
  "21892 - MANUTENÇÃO USINA MMN",
  "23435 - MOVIMENTAÇAO MMN",
  "22934 - CD ITUTINGA",
  "20575 - EXTRAÇÃO MFE URU",
  "20576 - BENEFICIAMENTO UMIDO MFE URU - PL01",
  "20577 - INFRAESTRUTURA MFE URU",
  "21196 - GERENCIA DE OPERAÇÕES URU",
  "21873 - MANUTENÇÃO USINA MFE URU",
  "21875 - MANUTENÇÃO TRANSPORTE MFE URU",
  "20586 - EXTRAÇÃO MFE MSC",
  "20587 - BENEFICIAMENTO UMIDO MFE MSC - USINA 04",
  "20588 - INFRAESTRUTURA MFE MSC",
  "20589 - MOVIMENTAÇÃO MFE MSC",
  "20590 - BENEFICIAMENTO SECO MFE MSC - USINA 02",
  "21701 - PLANTA MOVEL MFE MSC – ALTO DA SERRA",
  "21872 - MANUTENÇÃO TRANSPORTE MFE MSC",
  "21874 - MANUTENÇÃO USINA MFE MSC",
  "21198 - GERENCIA DE OPERAÇÕES MFE MSC",
  "22666 - BENEFICIAMENTO SECO MFE MSC - USINA 01",
  "23008 - BENEFICIAMENTO SECO MFE MSC - USINA 05",
  "23194 - PLANTA DE FILTRAGEM",
  "20593 - CONTROLE DE QUALIDADE",
  "20594 - LABORATORIO",
  "20642 - MANUTENCAO PREDIAL",
  "20643 - PATIO E JARDINAGEM",
  "20644 - LIMPEZA E HIGIENIZAÇÃO",
  "24641 - COI - CENTRO DE OPERAÇÕES INTEGRADAS URU",
  "24643 - COI - CENTRO DE OPERAÇÕES INTEGRADAS MSC",
  "24644 - LIMPEZA E HIGIENIZAÇÃO URU",
  "24645 - MANUTENCAO PREDIAL URU",
  "24646 - PATIO E JARDINAGEM URU",
  "24861 - ESCAVAÇÃO DE SUMPS",
  "25098 - CD MOGI",
  "20598 - DIRETORIA SUSTENTABILIDADE",
  "20599 - MEIO AMBIENTE",
  "20600 - RECUPERAÇÃO DE AREAS DEGRADADAS",
  "20601 - SUPRESSÃO VEGETAL",
  "24640 - SANEAMENTO E MONITORAMENTO",
  "24642 - CENTRAL DE MATERIAL DESCARTÁVEL - CMD",
  "24816 - RELAÇÕES INSTITUCIONAIS",
  "20544 - DIRETORIA TESOURARIA/FINANCEIRA",
  "20562 - DIRETORIA DE DESENVOLVIMENTO DE PROJETOS",
  "20566 - GERENCIA DE IMPLANTAÇÃO DE PROJETOS",
  "1010 - Diretoria"
];

// Setores da LHG Mining
export const SETORS = [
  "Administrativo",
  "Diretoria",
  "Engenharia",
  "Planejamento",
  "Operações",
  "Recursos Humanos",
  "Financeiro",
];

// Colaboradores pré-cadastrados
export const INITIAL_USERS: User[] = COLLABORATORS;

// Salas de Reunião
export const INITIAL_ROOMS: Room[] = [
  {
    id: "room_1",
    name: "Sala Carajás",
    capacity: 12,
    rules: { weekendLocked: true },
    blocked: false,
    items: ["Videoconferência", "Projetor", "Quadro Branco", "Ar Condicionado"]
  },
  {
    id: "room_2",
    name: "Sala Itabira",
    capacity: 8,
    rules: { weekendLocked: true },
    blocked: false,
    items: ["Projetor", "Quadro Branco", "Televisão", "Ar Condicionado"]
  },
  {
    id: "room_3",
    name: "Sala Brucutu",
    capacity: 6,
    rules: { weekendLocked: false },
    blocked: false,
    items: ["Quadro Branco", "Ar Condicionado", "Televisão"]
  },
  {
    id: "room_4",
    name: "Sala Serra Leste",
    capacity: 4,
    rules: { weekendLocked: false },
    blocked: false,
    items: ["Quadro Branco", "Ar Condicionado"]
  }
];

// Estações de Trabalho (Desks/Salão Principal)
export const INITIAL_DESKS: Desk[] = [
  {
    "id": "desk_1",
    "name": "Estação 01",
    "assignedUserMatricula": "9900001",
    "assignedUserName": "JOSE VICENTE TAVARES DE LIMA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_2",
    "name": "Estação 02",
    "assignedUserMatricula": "9900002",
    "assignedUserName": "ANA CAROLINA FERNANDES RAMOS",
    "sector": "Administrativo"
  },
  {
    "id": "desk_3",
    "name": "Estação 03",
    "assignedUserMatricula": "9900003",
    "assignedUserName": "MATHEUS JUNIOR ARROYO DE FREITAS",
    "sector": "Administrativo"
  },
  {
    "id": "desk_4",
    "name": "Estação 04",
    "assignedUserMatricula": "9900004",
    "assignedUserName": "RAYSSA KETYLIN LEMES DA SILVA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_5",
    "name": "Estação 05",
    "assignedUserMatricula": "9900005",
    "assignedUserName": "EUZIMAR CUELHAR DO NASCIMENTO RODRIGUES",
    "sector": "Administrativo"
  },
  {
    "id": "desk_6",
    "name": "Estação 06",
    "assignedUserMatricula": "9900006",
    "assignedUserName": "GABRIEL VINICIUS GOMES SALVATIERRA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_7",
    "name": "Estação 07",
    "assignedUserMatricula": "9900007",
    "assignedUserName": "RENATA JESSYKA SOUZA CAMPOS",
    "sector": "Administrativo"
  },
  {
    "id": "desk_8",
    "name": "Estação 08",
    "assignedUserMatricula": "9900008",
    "assignedUserName": "VIVIANE ARAUJO DE ALMEIDA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_9",
    "name": "Estação 09",
    "assignedUserMatricula": "9900009",
    "assignedUserName": "JAQUELINE CONCEICAO OLIVEIRA FERREIRA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_10",
    "name": "Estação 10",
    "sector": "Administrativo"
  },
  {
    "id": "desk_11",
    "name": "Estação 11",
    "assignedUserMatricula": "9000143",
    "assignedUserName": "FILIPE DOS SANTOS SILVA",
    "sector": "Operações"
  },
  {
    "id": "desk_12",
    "name": "Estação 12",
    "assignedUserMatricula": "9900012",
    "assignedUserName": "MARCO ANTONIO ABREU MATTOS",
    "sector": "Administrativo"
  },
  {
    "id": "desk_13",
    "name": "Estação 13",
    "assignedUserMatricula": "9900013",
    "assignedUserName": "ADILSON GOMES CAMPOS",
    "sector": "Administrativo"
  },
  {
    "id": "desk_14",
    "name": "Estação 14",
    "assignedUserMatricula": "9900014",
    "assignedUserName": "MICHEL SIQUEIRA GONCALVES",
    "sector": "Administrativo"
  },
  {
    "id": "desk_15",
    "name": "Estação 15",
    "assignedUserMatricula": "9900015",
    "assignedUserName": "KELLY OLSEN DE MATOS SOUZA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_16",
    "name": "Estação 16",
    "assignedUserMatricula": "9900016",
    "assignedUserName": "MARIZA SOARES DE ARRUDA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_17",
    "name": "Estação 17",
    "assignedUserMatricula": "9900017",
    "assignedUserName": "SANDRA DE LIMA E SILVA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_18",
    "name": "Estação 18",
    "sector": "Administrativo"
  },
  {
    "id": "desk_19",
    "name": "Estação 19",
    "assignedUserMatricula": "9900019",
    "assignedUserName": "ELEM VITORIA ELOY DA SILVA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_20",
    "name": "Estação 20",
    "assignedUserMatricula": "9900020",
    "assignedUserName": "SILVANA OLIVEIRA DA CONCEICAO",
    "sector": "Administrativo"
  },
  {
    "id": "desk_21",
    "name": "Estação 21",
    "assignedUserMatricula": "9900021",
    "assignedUserName": "NICKSON DO PRADO NUNES",
    "sector": "Administrativo"
  },
  {
    "id": "desk_22",
    "name": "Estação 22",
    "assignedUserMatricula": "9900022",
    "assignedUserName": "MARIA CAROLINA MERCURIO JANZANTE",
    "sector": "Administrativo"
  },
  {
    "id": "desk_23",
    "name": "Estação 23",
    "assignedUserMatricula": "9900023",
    "assignedUserName": "JESSICA APARECIDA MENDONCA FRANCO",
    "sector": "Administrativo"
  },
  {
    "id": "desk_24",
    "name": "Estação 24",
    "sector": "Administrativo"
  },
  {
    "id": "desk_25",
    "name": "Estação 25",
    "assignedUserMatricula": "9900025",
    "assignedUserName": "MARIA EDUARDA SILVA DE SOUZA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_26",
    "name": "Estação 26",
    "assignedUserMatricula": "9900026",
    "assignedUserName": "LAISA OLIVEIRA DA SILVA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_27",
    "name": "Estação 27",
    "assignedUserMatricula": "9900027",
    "assignedUserName": "BIANCA MARTINEZ RODRIGUES",
    "sector": "Administrativo"
  },
  {
    "id": "desk_28",
    "name": "Estação 28",
    "sector": "Administrativo"
  },
  {
    "id": "desk_29",
    "name": "Estação 29",
    "assignedUserMatricula": "9900029",
    "assignedUserName": "MARY LUCI ERROBIDART LEITE",
    "sector": "Administrativo"
  },
  {
    "id": "desk_30",
    "name": "Estação 30",
    "assignedUserMatricula": "9900030",
    "assignedUserName": "EDILENE ORTIZ DE BRITO MONTENEGRO",
    "sector": "Administrativo"
  },
  {
    "id": "desk_31",
    "name": "Estação 31",
    "assignedUserMatricula": "9900031",
    "assignedUserName": "RAFAELA LAURI JUSTINIANO PAZ",
    "sector": "Administrativo"
  },
  {
    "id": "desk_32",
    "name": "Estação 32",
    "assignedUserMatricula": "9900032",
    "assignedUserName": "PAULA FERNANDA VERGILIA BEZERRA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_33",
    "name": "Estação 33",
    "assignedUserMatricula": "9900033",
    "assignedUserName": "FLAVIANE NICOLE DE AMORIM ORTIZ",
    "sector": "Administrativo"
  },
  {
    "id": "desk_34",
    "name": "Estação 34",
    "assignedUserMatricula": "9000181",
    "assignedUserName": "VITOR FINK",
    "sector": "Administrativo"
  },
  {
    "id": "desk_35",
    "name": "Estação 35",
    "assignedUserMatricula": "9900035",
    "assignedUserName": "LORRAINE GARCIA PREZA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_36",
    "name": "Estação 36",
    "assignedUserMatricula": "9000006",
    "assignedUserName": "FABIO LACERDA DE ANDRADE",
    "sector": "Diretoria"
  },
  {
    "id": "desk_37",
    "name": "Estação 37",
    "assignedUserMatricula": "9900037",
    "assignedUserName": "JONATHAN LOPES BUBINIAK",
    "sector": "Administrativo"
  },
  {
    "id": "desk_38",
    "name": "Estação 38",
    "assignedUserMatricula": "9900038",
    "assignedUserName": "YAMARA RAYZA VAZ COUTINHO",
    "sector": "Administrativo"
  },
  {
    "id": "desk_39",
    "name": "Estação 39",
    "assignedUserMatricula": "9900039",
    "assignedUserName": "GUSTAVO VILASBOAS DE OLIVEIRA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_40",
    "name": "Estação 40",
    "assignedUserMatricula": "9900040",
    "assignedUserName": "CLEBER SANTANA MEDEIROS",
    "sector": "Administrativo"
  },
  {
    "id": "desk_41",
    "name": "Estação 41",
    "assignedUserMatricula": "9900041",
    "assignedUserName": "ELMIRO LIMA NETO",
    "sector": "Administrativo"
  },
  {
    "id": "desk_42",
    "name": "Estação 42",
    "assignedUserMatricula": "9900042",
    "assignedUserName": "LIDIA CRISTINA FRANCO BENICIO",
    "sector": "Administrativo"
  },
  {
    "id": "desk_43",
    "name": "Estação 43",
    "assignedUserMatricula": "3000011",
    "assignedUserName": "JESSICA MARTINS",
    "sector": "Administrativo"
  },
  {
    "id": "desk_44",
    "name": "Estação 44",
    "assignedUserMatricula": "3000019",
    "assignedUserName": "CHARLES FARIAS MENDOZA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_45",
    "name": "Estação 45",
    "assignedUserMatricula": "9900045",
    "assignedUserName": "GABRIEL DE LIMA CARDOSO",
    "sector": "Administrativo"
  },
  {
    "id": "desk_46",
    "name": "Estação 46",
    "assignedUserMatricula": "9900046",
    "assignedUserName": "CLAUDIA JEANNE DA COSTA RAMOS",
    "sector": "Administrativo"
  },
  {
    "id": "desk_47",
    "name": "Estação 47",
    "assignedUserMatricula": "9900047",
    "assignedUserName": "THIAGO CABRERA GARCIA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_48",
    "name": "Estação 48",
    "assignedUserMatricula": "9900048",
    "assignedUserName": "GABRIEL DE SOUZA JESUS",
    "sector": "Administrativo"
  },
  {
    "id": "desk_49",
    "name": "Estação 49",
    "assignedUserMatricula": "9900049",
    "assignedUserName": "JAQUELINE DE QUEIROZ KUKIEL",
    "sector": "Administrativo"
  },
  {
    "id": "desk_50",
    "name": "Estação 50",
    "sector": "Administrativo"
  },
  {
    "id": "desk_51",
    "name": "Estação 51",
    "assignedUserMatricula": "9900051",
    "assignedUserName": "RAUL CABRAL FIGLIE",
    "sector": "Administrativo"
  },
  {
    "id": "desk_52",
    "name": "Estação 52",
    "assignedUserMatricula": "9900052",
    "assignedUserName": "RICARDO BRENO DO NASCIMENTO SOBRINHO",
    "sector": "Administrativo"
  },
  {
    "id": "desk_53",
    "name": "Estação 53",
    "assignedUserMatricula": "9900053",
    "assignedUserName": "JANIELE DA SILVA CAMPOS",
    "sector": "Administrativo"
  },
  {
    "id": "desk_54",
    "name": "Estação 54",
    "assignedUserMatricula": "9900054",
    "assignedUserName": "LOURDES MARIA PALHETA DO NASCIMENTO",
    "sector": "Administrativo"
  },
  {
    "id": "desk_55",
    "name": "Estação 55",
    "assignedUserMatricula": "9900055",
    "assignedUserName": "WILSON CACERES JUNIOR",
    "sector": "Administrativo"
  },
  {
    "id": "desk_56",
    "name": "Estação 56",
    "assignedUserMatricula": "9900056",
    "assignedUserName": "RENATA AGUILAR DE ANDRADE MACEDO",
    "sector": "Administrativo"
  },
  {
    "id": "desk_57",
    "name": "Estação 57",
    "assignedUserMatricula": "9900057",
    "assignedUserName": "LANA RUBEA DAVILA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_58",
    "name": "Estação 58",
    "assignedUserMatricula": "9900058",
    "assignedUserName": "ALBERT GEORGE DE OLIVEIRA SILVA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_59",
    "name": "Estação 59",
    "assignedUserMatricula": "9900059",
    "assignedUserName": "MARCONI ANDRADE DOS ANJOS",
    "sector": "Administrativo"
  },
  {
    "id": "desk_60",
    "name": "Estação 60",
    "assignedUserMatricula": "9900060",
    "assignedUserName": "SANDRA MORAES CASTELLO",
    "sector": "Administrativo"
  },
  {
    "id": "desk_61",
    "name": "Estação 61",
    "sector": "Administrativo"
  },
  {
    "id": "desk_62",
    "name": "Estação 62",
    "sector": "Administrativo"
  },
  {
    "id": "desk_63",
    "name": "Estação 63",
    "assignedUserMatricula": "9900063",
    "assignedUserName": "NADIA MARIA MESQUITA ABRAO",
    "sector": "Administrativo"
  },
  {
    "id": "desk_64",
    "name": "Estação 64",
    "assignedUserMatricula": "9900064",
    "assignedUserName": "LETICIA SILVA PEREIRA DA COSTA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_65",
    "name": "Estação 65",
    "assignedUserMatricula": "9900065",
    "assignedUserName": "LAUREN ALINE DA COSTA CARVALHO",
    "sector": "Administrativo"
  },
  {
    "id": "desk_66",
    "name": "Estação 66",
    "assignedUserMatricula": "9900066",
    "assignedUserName": "LUANNY RONDON ORTIZ",
    "sector": "Administrativo"
  },
  {
    "id": "desk_67",
    "name": "Estação 67",
    "assignedUserMatricula": "9900067",
    "assignedUserName": "NATHALY FERNANDES RODRIGUES",
    "sector": "Administrativo"
  },
  {
    "id": "desk_68",
    "name": "Estação 68",
    "assignedUserMatricula": "9900068",
    "assignedUserName": "NUBIA E SILVA CINTRA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_69",
    "name": "Estação 69",
    "assignedUserMatricula": "9000131",
    "assignedUserName": "VIRGILIO WINICYUS LIMA SOARES",
    "sector": "Operações"
  },
  {
    "id": "desk_70",
    "name": "Estação 70",
    "assignedUserMatricula": "9900070",
    "assignedUserName": "RICARDO ANTONIO MARTIN MONDINI",
    "sector": "Administrativo"
  },
  {
    "id": "desk_71",
    "name": "Estação 71",
    "assignedUserMatricula": "9900071",
    "assignedUserName": "FELIPE DE MELLO ALEIXO LELLIS",
    "sector": "Administrativo"
  },
  {
    "id": "desk_72",
    "name": "Estação 72",
    "assignedUserMatricula": "9000085",
    "assignedUserName": "MARIO MARCIO DA COSTA NUNES",
    "sector": "Operações"
  },
  {
    "id": "desk_73",
    "name": "Estação 73",
    "assignedUserMatricula": "9900073",
    "assignedUserName": "LARISSA GABRIELLE SIMIAO NEIVA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_74",
    "name": "Estação 74",
    "assignedUserMatricula": "9900074",
    "assignedUserName": "ADRIANA DA SILVA",
    "sector": "Administrativo"
  },
  {
    "id": "desk_75",
    "name": "Estação 75",
    "assignedUserMatricula": "9900075",
    "assignedUserName": "JULIANE ANGELICA CARDOSO RAMIRES GOMES",
    "sector": "Administrativo"
  },
  {
    "id": "desk_76",
    "name": "Estação 76",
    "assignedUserMatricula": "9900076",
    "assignedUserName": "ALINE KARLA OLSEN DE MATOS",
    "sector": "Administrativo"
  }
];

// Initial Bookings (Meeting Rooms) - cleared for clean production setup
export const INITIAL_BOOKINGS: Booking[] = [];

// Initial Desk Absences
export const INITIAL_ABSENCES: DeskAbsence[] = [];

// Initial Desk Bookings
export const INITIAL_DESK_BOOKINGS: DeskBooking[] = [];

// Initial Simulated Emails
export const INITIAL_EMAILS: SimulatedEmail[] = [];

// Helper functions for Local Storage
export const getLocalStorage = <T>(key: string, initialValue: T): T => {
  try {
    const item = localStorage.getItem(`lhg_v2_${key}`);
    return item ? JSON.parse(item) : initialValue;
  } catch (error) {
    console.error(`Error loading key "lhg_v2_${key}" from localStorage:`, error);
    return initialValue;
  }
};

export const setLocalStorage = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(`lhg_v2_${key}`, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving key "lhg_v2_${key}" to localStorage:`, error);
  }
};

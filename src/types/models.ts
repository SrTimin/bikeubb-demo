export type UserRole = "STUDENT" | "GUARD";
export type VehicleType = "BICICLETA" | "SCOOTER";
export type ParkingStatus = "ACTIVE" | "COMPLETED" | "GUARD_RELEASED";
export type GuardAlertStatus = "PENDING" | "EN_ROUTE" | "RESOLVED" | "CANCELLED";

export interface User {
  id: number;
  rut: string;
  nombre: string;
  carrera: string;
  anioIngreso: string;
  telefono: string;
  correoInstitucional: string;
  correoPersonal: string;
  role: UserRole;
  campus: string;
  guardZone: string;
  posX: number;
  posY: number;
}

export interface Vehicle {
  id: number;
  userId: number;
  tipo: VehicleType;
  marca: string;
  modelo: string;
  color: string;
  numeroSerie: string;
  notas: string;
  esPrincipal: boolean;
}

export interface BikeRack {
  id: number;
  codigo: string;
  nombre: string;
  campus: string;
  zona: string;
  capacidadTotal: number;
  tieneTecho: boolean;
  tieneCamaras: boolean;
  tieneGuardia: boolean;
  horario: string;
  posX: number;
  posY: number;
  spotStartNumber: number;
}

export interface ParkingRecord {
  id: number;
  userId: number;
  vehicleId: number;
  rackId: number;
  spotNumber: number;
  qrCode: string;
  checkInMillis: number;
  checkOutMillis: number | null;
  status: ParkingStatus;
  guardNote: string;
}

export interface Incident {
  id: number;
  rackId: number;
  spotNumber: number | null;
  recordId: number | null;
  reporterName: string;
  tipo: string;
  descripcion: string;
  severity: "BAJA" | "MEDIA" | "ALTA";
  createdAtMillis: number;
  resolved: boolean;
  resolvedAtMillis: number | null;
}

export interface GuardAlert {
  id: number;
  studentId: number;
  guardId: number;
  rackId: number;
  spotNumber: number | null;
  reason: string;
  note: string;
  distanceMeters: number;
  status: GuardAlertStatus;
  createdAtMillis: number;
  acknowledgedAtMillis: number | null;
  resolvedAtMillis: number | null;
}

export interface ParkingRecordDetail {
  record: ParkingRecord;
  user?: User;
  vehicle?: Vehicle;
  rack?: BikeRack;
  durationMillis: number;
}

export interface RackAvailability {
  rack: BikeRack;
  occupiedSpots: Record<number, ParkingRecordDetail>;
  occupiedCount: number;
  availableCount: number;
  occupancyRatio: number;
  spots: number[];
}

export interface IncidentDetail {
  incident: Incident;
  rack?: BikeRack;
}

export interface GuardAlertDetail {
  alert: GuardAlert;
  student?: User;
  guard?: User;
  rack?: BikeRack;
}

export interface StudentStats {
  totalTrips: number;
  totalDurationMinutes: number;
  estimatedCo2SavedKg: number;
  favoriteRackName: string;
}

export type QrActionResult =
  | { type: "READY_TO_PARK"; rack: BikeRack; spotNumber: number; qrCode: string }
  | { type: "ALREADY_PARKED"; activeRecord: ParkingRecordDetail; scannedSpot: number }
  | { type: "SPOT_OCCUPIED"; rack: BikeRack; spotNumber: number; occupiedSinceMillis: number }
  | { type: "NO_VEHICLES"; rack: BikeRack; spotNumber: number }
  | { type: "INVALID_QR"; rawContent: string; reason: string };

export type GuardVerifyResult =
  | { type: "OCCUPIED"; detail: ParkingRecordDetail }
  | { type: "EMPTY"; rack: BikeRack; spotNumber: number }
  | { type: "INVALID"; reason: string };

export interface BikeUbbDemoState {
  currentUserId: number | null;
  users: User[];
  vehicles: Vehicle[];
  racks: BikeRack[];
  records: ParkingRecord[];
  incidents: Incident[];
  guardAlerts: GuardAlert[];
  nextId: number;
}

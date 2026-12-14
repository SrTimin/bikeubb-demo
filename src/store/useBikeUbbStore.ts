import { useCallback, useEffect, useMemo, useState } from "react";
import { createSeedState } from "@/data/seedData";
import type {
  BikeRack,
  BikeUbbDemoState,
  GuardAlertDetail,
  GuardVerifyResult,
  Incident,
  IncidentDetail,
  ParkingRecordDetail,
  QrActionResult,
  RackAvailability,
  StudentStats,
  User,
  UserRole,
  Vehicle,
  VehicleType,
} from "@/types/models";
import { findNearestGuard } from "@/utils/formatters";

const STORAGE_KEY = "bikeubb_demo_state_v1";
const LEGACY_QR_REGEX = /^UBB-BICI-Estacionamiento:(\d+)$/i;
const COMPACT_QR_REGEX = /^#?(\d+)$/;

function loadInitialState(): BikeUbbDemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BikeUbbDemoState;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.racks)) {
        return parsed;
      }
    }
  } catch {
    // fall back to seed
  }
  return createSeedState();
}

export function useBikeUbbStore() {
  const [state, setState] = useState<BikeUbbDemoState>(loadInitialState);
  const [pendingQrResult, setPendingQrResult] = useState<QrActionResult | null>(null);
  const [guardVerifyResult, setGuardVerifyResult] = useState<GuardVerifyResult | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota
    }
  }, [state]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const allGuards = useMemo(
    () => state.users.filter((u) => u.role === "GUARD"),
    [state.users]
  );

  const userMap = useMemo(() => new Map(state.users.map((u) => [u.id, u])), [state.users]);
  const vehicleMap = useMemo(() => new Map(state.vehicles.map((v) => [v.id, v])), [state.vehicles]);
  const rackMap = useMemo(() => new Map(state.racks.map((r) => [r.id, r])), [state.racks]);

  const allRecordDetails = useMemo<ParkingRecordDetail[]>(() => {
    const now = Date.now();
    return [...state.records]
      .sort((a, b) => b.checkInMillis - a.checkInMillis)
      .map((record) => ({
        record,
        user: userMap.get(record.userId),
        vehicle: vehicleMap.get(record.vehicleId),
        rack: rackMap.get(record.rackId),
        durationMillis: Math.max(0, (record.checkOutMillis ?? now) - record.checkInMillis),
      }));
  }, [state.records, userMap, vehicleMap, rackMap]);

  const activeRecordDetails = useMemo(
    () => allRecordDetails.filter((d) => d.record.status === "ACTIVE"),
    [allRecordDetails]
  );

  const rackAvailabilities = useMemo<RackAvailability[]>(() => {
    return state.racks.map((rack) => {
      const occupiedSpots: Record<number, ParkingRecordDetail> = {};
      for (const detail of activeRecordDetails) {
        if (detail.record.rackId === rack.id) {
          occupiedSpots[detail.record.spotNumber] = detail;
        }
      }
      const occupiedCount = Object.keys(occupiedSpots).length;
      const availableCount = Math.max(0, rack.capacidadTotal - occupiedCount);
      const occupancyRatio =
        rack.capacidadTotal === 0
          ? 0
          : Math.min(1, Math.max(0, occupiedCount / rack.capacidadTotal));
      const spots = Array.from({ length: rack.capacidadTotal }, (_, i) => rack.spotStartNumber + i);
      return { rack, occupiedSpots, occupiedCount, availableCount, occupancyRatio, spots };
    });
  }, [state.racks, activeRecordDetails]);

  const userVehicles = useMemo(() => {
    if (!currentUser) return [];
    return state.vehicles
      .filter((v) => v.userId === currentUser.id)
      .sort((a, b) => Number(b.esPrincipal) - Number(a.esPrincipal) || b.id - a.id);
  }, [state.vehicles, currentUser]);

  const userRecords = useMemo(() => {
    if (!currentUser) return [];
    return allRecordDetails.filter((d) => d.record.userId === currentUser.id);
  }, [allRecordDetails, currentUser]);

  const userActiveRecord = useMemo(
    () => userRecords.find((d) => d.record.status === "ACTIVE") ?? null,
    [userRecords]
  );

  const userStats = useMemo<StudentStats>(() => {
    if (userRecords.length === 0) {
      return {
        totalTrips: 0,
        totalDurationMinutes: 0,
        estimatedCo2SavedKg: 0,
        favoriteRackName: "Sin viajes aún",
      };
    }
    const totalDurationMinutes = userRecords.reduce(
      (acc, d) => acc + Math.floor(d.durationMillis / 60_000),
      0
    );
    const estimatedCo2SavedKg = Math.round(userRecords.length * 1.35 * 10) / 10;
    const freq = new Map<string, number>();
    for (const r of userRecords) {
      const name = r.rack?.nombre;
      if (name) freq.set(name, (freq.get(name) ?? 0) + 1);
    }
    let favoriteRackName = "Sin viajes aún";
    let bestCount = 0;
    for (const [name, count] of freq.entries()) {
      if (count > bestCount) {
        bestCount = count;
        favoriteRackName = name;
      }
    }
    return {
      totalTrips: userRecords.length,
      totalDurationMinutes,
      estimatedCo2SavedKg,
      favoriteRackName,
    };
  }, [userRecords]);

  const allIncidents = useMemo<IncidentDetail[]>(() => {
    return [...state.incidents]
      .sort((a, b) => Number(a.resolved) - Number(b.resolved) || b.createdAtMillis - a.createdAtMillis)
      .map((incident) => ({ incident, rack: rackMap.get(incident.rackId) }));
  }, [state.incidents, rackMap]);

  const allGuardAlerts = useMemo<GuardAlertDetail[]>(() => {
    return [...state.guardAlerts]
      .sort((a, b) => b.createdAtMillis - a.createdAtMillis)
      .map((alert) => ({
        alert,
        student: userMap.get(alert.studentId),
        guard: userMap.get(alert.guardId),
        rack: rackMap.get(alert.rackId),
      }));
  }, [state.guardAlerts, userMap, rackMap]);

  const studentActiveGuardAlert = useMemo(() => {
    if (!currentUser) return null;
    return (
      allGuardAlerts.find(
        (d) =>
          d.alert.studentId === currentUser.id &&
          (d.alert.status === "PENDING" || d.alert.status === "EN_ROUTE")
      ) ?? null
    );
  }, [allGuardAlerts, currentUser]);

  const guardActiveAlerts = useMemo(() => {
    if (!currentUser) return [];
    return allGuardAlerts.filter(
      (d) =>
        d.alert.guardId === currentUser.id &&
        (d.alert.status === "PENDING" || d.alert.status === "EN_ROUTE")
    );
  }, [allGuardAlerts, currentUser]);

  // Auth & session
  const loginAsDemoRole = useCallback(
    (role: UserRole) => {
      setState((prev) => {
        let target: User | undefined;
        if (role === "GUARD") {
          const activeAlert = prev.guardAlerts.find(
            (a) => a.status === "PENDING" || a.status === "EN_ROUTE"
          );
          if (activeAlert) {
            target = prev.users.find((u) => u.id === activeAlert.guardId);
          }
          if (!target) {
            target = prev.users.find((u) => u.role === "GUARD");
          }
        } else {
          target = prev.users.find((u) => u.role === "STUDENT");
        }
        if (!target) return prev;
        showToast(`Bienvenido, ${target.nombre}`);
        return { ...prev, currentUserId: target.id };
      });
    },
    [showToast]
  );

  const switchGuardProfile = useCallback(
    (guardId: number) => {
      const target = state.users.find((u) => u.id === guardId && u.role === "GUARD");
      if (!target) return;
      setState((prev) => ({ ...prev, currentUserId: target.id }));
      showToast(`Turno activo: ${target.nombre}`);
    },
    [state.users, showToast]
  );

  const loginByEmail = useCallback(
    (identifier: string, onError: (msg: string) => void) => {
      const clean = identifier.trim();
      if (!clean) {
        onError("Ingresa tu RUT o correo institucional.");
        return;
      }
      const normalizedRut = clean.replace(/[.\-\s]/g, "").toLowerCase();
      const user = state.users.find(
        (u) =>
          u.correoInstitucional.toLowerCase() === clean.toLowerCase() ||
          u.correoPersonal.toLowerCase() === clean.toLowerCase() ||
          u.rut.replace(/[.\-\s]/g, "").toLowerCase() === normalizedRut
      );
      if (!user) {
        onError("RUT o correo no registrado. Usa un acceso de prueba o crea tu cuenta.");
        return;
      }
      setState((prev) => ({ ...prev, currentUserId: user.id }));
      showToast(`Sesión iniciada como ${user.nombre}`);
    },
    [state.users, showToast]
  );

  const registerStudent = useCallback(
    (
      payload: {
        nombre: string;
        rut: string;
        carrera: string;
        anioIngreso: string;
        telefono: string;
        correoInstitucional: string;
        correoPersonal: string;
        campus: string;
      },
      onSuccess: () => void,
      onError: (msg: string) => void
    ) => {
      if (!payload.nombre.trim() || !payload.correoInstitucional.trim() || !payload.carrera.trim()) {
        onError("Completa nombre, carrera y correo institucional.");
        return;
      }
      const dup = state.users.some(
        (u) => u.correoInstitucional.toLowerCase() === payload.correoInstitucional.trim().toLowerCase()
      );
      if (dup) {
        onError("Ya existe una cuenta con ese correo institucional.");
        return;
      }
      setState((prev) => {
        const id = prev.nextId;
        const newUser: User = {
          id,
          rut: payload.rut.trim() || "Sin RUT",
          nombre: payload.nombre.trim(),
          carrera: payload.carrera.trim(),
          anioIngreso: payload.anioIngreso.trim() || "2026-1",
          telefono: payload.telefono.trim() || "No registrado",
          correoInstitucional: payload.correoInstitucional.trim(),
          correoPersonal: payload.correoPersonal.trim() || payload.correoInstitucional.trim(),
          role: "STUDENT",
          campus: payload.campus.trim() || "Concepción",
          guardZone: "",
          posX: 0.5,
          posY: 0.5,
        };
        return {
          ...prev,
          nextId: id + 1,
          users: [...prev.users, newUser],
          currentUserId: id,
        };
      });
      showToast("Cuenta creada. ¡Bienvenido a BikeUBB!");
      onSuccess();
    },
    [state.users, showToast]
  );

  const updateProfile = useCallback(
    (updated: User) => {
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === updated.id ? updated : u)),
      }));
      showToast("Perfil actualizado");
    },
    [showToast]
  );

  const logout = useCallback(() => {
    setPendingQrResult(null);
    setGuardVerifyResult(null);
    setState((prev) => ({ ...prev, currentUserId: null }));
  }, []);

  // Vehicles
  const saveVehicle = useCallback(
    (
      payload: {
        id?: number;
        tipo: VehicleType;
        marca: string;
        modelo: string;
        color: string;
        numeroSerie: string;
        notas: string;
        esPrincipal: boolean;
      },
      onSuccess: () => void,
      onError: (msg: string) => void
    ) => {
      if (!currentUser) return;
      if (!payload.marca.trim() || !payload.modelo.trim() || !payload.color.trim()) {
        onError("Marca, modelo y color son obligatorios.");
        return;
      }
      setState((prev) => {
        const existing = prev.vehicles.filter((v) => v.userId === currentUser.id);
        const shouldBePrimary = payload.esPrincipal || existing.length === 0;
        let vehicles = shouldBePrimary
          ? prev.vehicles.map((v) =>
              v.userId === currentUser.id ? { ...v, esPrincipal: false } : v
            )
          : [...prev.vehicles];

        if (payload.id) {
          vehicles = vehicles.map((v) =>
            v.id === payload.id
              ? {
                  ...v,
                  tipo: payload.tipo,
                  marca: payload.marca.trim(),
                  modelo: payload.modelo.trim(),
                  color: payload.color.trim(),
                  numeroSerie: payload.numeroSerie.trim(),
                  notas: payload.notas.trim(),
                  esPrincipal: shouldBePrimary,
                }
              : v
          );
          return { ...prev, vehicles };
        }
        const id = prev.nextId;
        const created: Vehicle = {
          id,
          userId: currentUser.id,
          tipo: payload.tipo,
          marca: payload.marca.trim(),
          modelo: payload.modelo.trim(),
          color: payload.color.trim(),
          numeroSerie: payload.numeroSerie.trim(),
          notas: payload.notas.trim(),
          esPrincipal: shouldBePrimary,
        };
        return { ...prev, nextId: id + 1, vehicles: [...vehicles, created] };
      });
      showToast(payload.id ? "Vehículo actualizado" : "Vehículo agregado");
      onSuccess();
    },
    [currentUser, showToast]
  );

  const setPrimaryVehicle = useCallback(
    (vehicleId: number) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        vehicles: prev.vehicles.map((v) =>
          v.userId === currentUser.id ? { ...v, esPrincipal: v.id === vehicleId } : v
        ),
      }));
      showToast("Vehículo principal actualizado");
    },
    [currentUser, showToast]
  );

  const deleteVehicle = useCallback(
    (vehicle: Vehicle) => {
      const isParked = state.records.some(
        (r) => r.status === "ACTIVE" && r.vehicleId === vehicle.id
      );
      if (isParked) {
        showToast("No puedes eliminar un vehículo que está estacionado actualmente.");
        return;
      }
      setState((prev) => {
        const remaining = prev.vehicles.filter((v) => v.id !== vehicle.id);
        const userRemaining = remaining.filter((v) => v.userId === vehicle.userId);
        if (userRemaining.length > 0 && !userRemaining.some((v) => v.esPrincipal)) {
          const firstId = userRemaining[0].id;
          return {
            ...prev,
            vehicles: remaining.map((v) => (v.id === firstId ? { ...v, esPrincipal: true } : v)),
          };
        }
        return { ...prev, vehicles: remaining };
      });
      showToast("Vehículo eliminado");
    },
    [state.records, showToast]
  );

  // QR Resolution & Parking
  const resolveSpotFromQr = useCallback(
    (rawQr: string): { rack: BikeRack; spotNumber: number } | null => {
      const trimmed = rawQr.trim();
      const m1 = LEGACY_QR_REGEX.exec(trimmed);
      const m2 = m1 ? null : COMPACT_QR_REGEX.exec(trimmed);
      const spotNumber = Number(m1?.[1] ?? m2?.[1]);
      if (!Number.isInteger(spotNumber)) return null;
      const rack = state.racks.find(
        (r) => spotNumber >= r.spotStartNumber && spotNumber < r.spotStartNumber + r.capacidadTotal
      );
      if (!rack) return null;
      return { rack, spotNumber };
    },
    [state.racks]
  );

  const handleStudentQrScan = useCallback(
    (rawContent: string) => {
      if (!currentUser) return;
      const resolved = resolveSpotFromQr(rawContent);
      if (!resolved) {
        setPendingQrResult({
          type: "INVALID_QR",
          rawContent,
          reason: "Formato esperado: UBB-BICI-Estacionamiento:<1..80>",
        });
        return;
      }
      if (userActiveRecord) {
        setPendingQrResult({
          type: "ALREADY_PARKED",
          activeRecord: userActiveRecord,
          scannedSpot: resolved.spotNumber,
        });
        return;
      }
      const occupied = activeRecordDetails.find(
        (d) => d.record.rackId === resolved.rack.id && d.record.spotNumber === resolved.spotNumber
      );
      if (occupied) {
        setPendingQrResult({
          type: "SPOT_OCCUPIED",
          rack: resolved.rack,
          spotNumber: resolved.spotNumber,
          occupiedSinceMillis: occupied.record.checkInMillis,
        });
        return;
      }
      if (userVehicles.length === 0) {
        setPendingQrResult({
          type: "NO_VEHICLES",
          rack: resolved.rack,
          spotNumber: resolved.spotNumber,
        });
        return;
      }
      setPendingQrResult({
        type: "READY_TO_PARK",
        rack: resolved.rack,
        spotNumber: resolved.spotNumber,
        qrCode: `UBB-BICI-Estacionamiento:${resolved.spotNumber}`,
      });
    },
    [currentUser, resolveSpotFromQr, userActiveRecord, activeRecordDetails, userVehicles]
  );

  const confirmCheckIn = useCallback(
    (vehicleId: number, rackId: number, spotNumber: number, qrCode: string) => {
      if (!currentUser) return;
      setState((prev) => {
        const id = prev.nextId;
        return {
          ...prev,
          nextId: id + 1,
          records: [
            {
              id,
              userId: currentUser.id,
              vehicleId,
              rackId,
              spotNumber,
              qrCode,
              checkInMillis: Date.now(),
              checkOutMillis: null,
              status: "ACTIVE",
              guardNote: "",
            },
            ...prev.records,
          ],
        };
      });
      setPendingQrResult(null);
      showToast(`Estacionamiento #${spotNumber} registrado con éxito`);
    },
    [currentUser, showToast]
  );

  const checkOutRecord = useCallback(
    (recordId: number, byGuard = false, guardNote = "") => {
      setState((prev) => ({
        ...prev,
        records: prev.records.map((r) =>
          r.id === recordId
            ? {
                ...r,
                checkOutMillis: Date.now(),
                status: byGuard ? "GUARD_RELEASED" : "COMPLETED",
                guardNote: guardNote.trim() || r.guardNote,
              }
            : r
        ),
      }));
      setPendingQrResult(null);
      setGuardVerifyResult(null);
      showToast(byGuard ? "Retiro validado por guardia" : "Vehículo retirado correctamente");
    },
    [showToast]
  );

  // Guard QR verify & Incidents
  const verifyQrAsGuard = useCallback(
    (rawContent: string) => {
      const resolved = resolveSpotFromQr(rawContent);
      if (!resolved) {
        setGuardVerifyResult({
          type: "INVALID",
          reason: "Código QR no reconocido. Usa UBB-BICI-Estacionamiento:<1..80>.",
        });
        return;
      }
      const active = activeRecordDetails.find(
        (d) => d.record.rackId === resolved.rack.id && d.record.spotNumber === resolved.spotNumber
      );
      if (!active) {
        setGuardVerifyResult({
          type: "EMPTY",
          rack: resolved.rack,
          spotNumber: resolved.spotNumber,
        });
        return;
      }
      setGuardVerifyResult({ type: "OCCUPIED", detail: active });
    },
    [resolveSpotFromQr, activeRecordDetails]
  );

  const createIncident = useCallback(
    (
      payload: {
        rackId: number;
        spotNumber: number | null;
        recordId: number | null;
        tipo: string;
        descripcion: string;
        severity: "BAJA" | "MEDIA" | "ALTA";
      },
      onSuccess: () => void,
      onError: (msg: string) => void
    ) => {
      if (!payload.tipo.trim() || !payload.descripcion.trim()) {
        onError("Completa el tipo y descripción de la incidencia.");
        return;
      }
      const reporter = currentUser ? `${currentUser.nombre} (Guardia)` : "Guardia UBB";
      setState((prev) => {
        const id = prev.nextId;
        const created: Incident = {
          id,
          rackId: payload.rackId,
          spotNumber: payload.spotNumber,
          recordId: payload.recordId,
          reporterName: reporter,
          tipo: payload.tipo.trim(),
          descripcion: payload.descripcion.trim(),
          severity: payload.severity,
          createdAtMillis: Date.now(),
          resolved: false,
          resolvedAtMillis: null,
        };
        return { ...prev, nextId: id + 1, incidents: [created, ...prev.incidents] };
      });
      showToast("Incidencia registrada");
      onSuccess();
    },
    [currentUser, showToast]
  );

  const toggleIncidentResolved = useCallback(
    (incident: Incident) => {
      const nowResolved = !incident.resolved;
      setState((prev) => ({
        ...prev,
        incidents: prev.incidents.map((item) =>
          item.id === incident.id
            ? {
                ...item,
                resolved: nowResolved,
                resolvedAtMillis: nowResolved ? Date.now() : null,
              }
            : item
        ),
      }));
      showToast(nowResolved ? "Incidencia marcada como resuelta" : "Incidencia reabierta");
    },
    [showToast]
  );

  // Guard Proximity Dispatch & Alarms
  const callNearestGuard = useCallback(
    (
      rackId: number,
      spotNumber: number | null,
      reason: string,
      note: string,
      onSuccess: () => void,
      onError: (msg: string) => void
    ) => {
      if (!currentUser) return;
      if (studentActiveGuardAlert) {
        onError("Ya tienes un llamado activo a un guardia.");
        return;
      }
      const rack = state.racks.find((r) => r.id === rackId);
      if (!rack) {
        onError("Bicicletero no encontrado.");
        return;
      }
      const nearest = findNearestGuard(allGuards, rack);
      if (!nearest) {
        onError("No hay guardias disponibles en turno.");
        return;
      }
      setState((prev) => {
        const id = prev.nextId;
        return {
          ...prev,
          nextId: id + 1,
          guardAlerts: [
            {
              id,
              studentId: currentUser.id,
              guardId: nearest.guard.id,
              rackId: rack.id,
              spotNumber,
              reason: reason.trim() || "Asistencia en bicicletero",
              note: note.trim(),
              distanceMeters: nearest.distanceMeters,
              status: "PENDING",
              createdAtMillis: Date.now(),
              acknowledgedAtMillis: null,
              resolvedAtMillis: null,
            },
            ...prev.guardAlerts,
          ],
        };
      });
      showToast(
        `Alarma enviada a ${nearest.guard.nombre} (guardia más cercano, ~${nearest.distanceMeters} m)`
      );
      onSuccess();
    },
    [currentUser, studentActiveGuardAlert, state.racks, allGuards, showToast]
  );

  const acknowledgeGuardAlert = useCallback(
    (alertId: number) => {
      setState((prev) => ({
        ...prev,
        guardAlerts: prev.guardAlerts.map((a) =>
          a.id === alertId
            ? { ...a, status: "EN_ROUTE", acknowledgedAtMillis: Date.now() }
            : a
        ),
      }));
      showToast("Alarma confirmada · En camino al bicicletero");
    },
    [showToast]
  );

  const resolveGuardAlert = useCallback(
    (alertId: number) => {
      setState((prev) => ({
        ...prev,
        guardAlerts: prev.guardAlerts.map((a) =>
          a.id === alertId
            ? { ...a, status: "RESOLVED", resolvedAtMillis: Date.now() }
            : a
        ),
      }));
      showToast("Llamado marcado como atendido");
    },
    [showToast]
  );

  const cancelGuardAlert = useCallback(
    (alertId: number) => {
      setState((prev) => ({
        ...prev,
        guardAlerts: prev.guardAlerts.map((a) =>
          a.id === alertId
            ? { ...a, status: "CANCELLED", resolvedAtMillis: Date.now() }
            : a
        ),
      }));
      showToast("Llamado al guardia cancelado");
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createSeedState();
    setState(fresh);
    setPendingQrResult(null);
    setGuardVerifyResult(null);
    showToast("Datos de demostración restablecidos");
  }, [showToast]);

  return {
    currentUser,
    allGuards,
    rackAvailabilities,
    userVehicles,
    userRecords,
    userActiveRecord,
    userStats,
    activeRecordDetails,
    allIncidents,
    allGuardAlerts,
    studentActiveGuardAlert,
    guardActiveAlerts,
    pendingQrResult,
    guardVerifyResult,
    toastMessage,
    setPendingQrResult,
    setGuardVerifyResult,
    loginAsDemoRole,
    switchGuardProfile,
    loginByEmail,
    registerStudent,
    updateProfile,
    logout,
    saveVehicle,
    setPrimaryVehicle,
    deleteVehicle,
    handleStudentQrScan,
    confirmCheckIn,
    checkOutRecord,
    verifyQrAsGuard,
    createIncident,
    toggleIncidentResolved,
    callNearestGuard,
    acknowledgeGuardAlert,
    resolveGuardAlert,
    cancelGuardAlert,
    resetDemoData,
  };
}

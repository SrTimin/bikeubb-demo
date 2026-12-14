import { useEffect, useMemo, useState } from "react";
import {
  BellRing,
  Bike,
  ChevronRight,
  LogOut,
  Pencil,
  QrCode,
  Shield,
  Zap,
} from "lucide-react";
import type {
  GuardAlertDetail,
  ParkingRecordDetail,
  RackAvailability,
  StudentStats,
  User,
  Vehicle,
} from "@/types/models";
import {
  formatStopwatch,
  formatTimeOnly,
  formatTotalHours,
  vehicleDisplayName,
  vehicleTypeLabel,
} from "@/utils/formatters";
import {
  PhoneModal,
  UbbSectionCard,
  UbbSectionLabel,
  UbbStatusTag,
  UbbTopBar,
  VehicleColorDot,
} from "@/components/UbbUi";
import {
  CallGuardDialog,
  StudentActiveGuardAlertCard,
} from "@/components/GuardAlertComponents";

export function StudentHomeScreen({
  user,
  activeRecord,
  vehicles,
  racks,
  guards,
  activeGuardAlert,
  stats,
  onSwitchToGuard,
  onOpenQrScanner,
  onOpenVehicles,
  onOpenCampusMap,
  onCheckOut,
  onCallGuard,
  onCancelGuardAlert,
  onResolveGuardAlert,
  onUpdateProfile,
  onLogout,
}: {
  user: User;
  activeRecord: ParkingRecordDetail | null;
  vehicles: Vehicle[];
  racks: RackAvailability[];
  guards: User[];
  activeGuardAlert: GuardAlertDetail | null;
  stats: StudentStats;
  onSwitchToGuard: () => void;
  onOpenQrScanner: () => void;
  onOpenVehicles: () => void;
  onOpenCampusMap: () => void;
  onCheckOut: (recordId: number) => void;
  onCallGuard: (
    rackId: number,
    spotNumber: number | null,
    reason: string,
    note: string,
    onSuccess: () => void,
    onError: (err: string) => void
  ) => void;
  onCancelGuardAlert: (alertId: number) => void;
  onResolveGuardAlert: (alertId: number) => void;
  onUpdateProfile: (user: User) => void;
  onLogout: () => void;
}) {
  const [showRetireConfirm, setShowRetireConfirm] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showCallGuard, setShowCallGuard] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!activeRecord) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [activeRecord]);

  const totalAvailable = useMemo(
    () => racks.reduce((acc, r) => acc + r.availableCount, 0),
    [racks]
  );
  const totalCapacity = useMemo(
    () => racks.reduce((acc, r) => acc + r.rack.capacidadTotal, 0),
    [racks]
  );
  const primaryVehicle = useMemo(
    () => vehicles.find((v) => v.esPrincipal) ?? vehicles[0] ?? null,
    [vehicles]
  );
  const initials = useMemo(
    () =>
      user.nombre
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0].toUpperCase())
        .join(""),
    [user.nombre]
  );

  const [editCarrera, setEditCarrera] = useState(user.carrera);
  const [editTelefono, setEditTelefono] = useState(user.telefono);
  const [editCorreoPers, setEditCorreoPers] = useState(user.correoPersonal);

  const openEditProfile = () => {
    setEditCarrera(user.carrera);
    setEditTelefono(user.telefono);
    setEditCorreoPers(user.correoPersonal);
    setShowEditProfile(true);
  };

  return (
    <div className="relative flex h-full flex-col bg-[#F4F7FA]">
      <UbbTopBar
        title="BikeUBB"
        actions={
          <>
            <button
              type="button"
              onClick={onSwitchToGuard}
              title="Vista Guardia"
              aria-label="Vista Guardia"
              className="flex size-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
            >
              <Shield className="size-[19px]" />
            </button>
            <button
              type="button"
              onClick={onLogout}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className="flex size-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
            >
              <LogOut className="size-[19px]" />
            </button>
          </>
        }
      />

      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 phone-scroll">
        {/* Credencial Estudiante UBB */}
        <div className="relative overflow-hidden rounded-[14px] border border-[#001D38] bg-[#002D54] p-4 text-white">
          <img
            src="/ic_bikeubb_foreground.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-5 -bottom-6 size-36 opacity-[0.09] brightness-0 invert"
          />
          <div className="relative space-y-3">
            <div className="flex items-center justify-between gap-2 text-[10px]">
              <span className="font-bold tracking-[0.08em] text-[#3898EC]">
                CREDENCIAL ESTUDIANTE · UBB
              </span>
              <span className="text-white/75">Ingreso {user.anioIngreso}</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-white/15 text-sm font-bold text-white">
                {initials}
              </div>
              <div className="min-w-0">
                <div className="truncate text-[15px] font-bold text-white">{user.nombre}</div>
                <div className="truncate text-xs text-white/80">{user.carrera}</div>
              </div>
            </div>

            <div className="h-px bg-white/12" />

            <div className="flex items-center justify-between text-[11px] text-white/85">
              <span className="font-mono">RUT {user.rut}</span>
              <span>Sede {user.campus}</span>
            </div>
          </div>
        </div>

        {/* Estacionamiento */}
        <div className="space-y-2">
          <UbbSectionLabel text="Estacionamiento" />
          {activeRecord ? (
            <div className="overflow-hidden rounded-xl border border-[#15803D]/35 bg-[#ECF8F0]">
              <div className="flex">
                <div className="w-1 shrink-0 bg-[#15803D]" />
                <div className="flex-1 space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <UbbStatusTag
                      text={`ESTACIONADO · PUESTO #${activeRecord.record.spotNumber}`}
                      tone="success"
                    />
                    <span className="font-mono text-sm font-bold text-[#15803D]">
                      {formatStopwatch(now - activeRecord.record.checkInMillis)}
                    </span>
                  </div>
                  <div>
                    <div className="text-[15px] font-bold text-[#0F1B29]">
                      {activeRecord.rack?.nombre ?? "Bicicletero UBB"}
                    </div>
                    <div className="text-xs text-[#4F6074]">
                      {vehicleDisplayName(activeRecord.vehicle)} · {activeRecord.vehicle?.color}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#4F6074]">
                      Ingreso a las {formatTimeOnly(activeRecord.record.checkInMillis)} hrs
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowRetireConfirm(true)}
                    className="w-full rounded-[10px] border border-[#B91C1C]/65 bg-white py-2.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FDF0F0]"
                  >
                    Registrar salida
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-[#3898EC]/35 bg-[#EAF4FD] p-4">
              <div className="text-[15px] font-bold text-[#0F1B29]">
                Sin vehículo estacionado
              </div>
              <p className="mt-0.5 text-xs text-[#4F6074]">
                {primaryVehicle
                  ? `Listo con ${vehicleDisplayName(primaryVehicle)} (${primaryVehicle.color})`
                  : "Escanea el código QR de un bicicletero UBB para registrar ingreso."}
              </p>
              <button
                type="button"
                onClick={onOpenQrScanner}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#002D54] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#001D38]"
              >
                <QrCode className="size-4" />
                <span>Escanear código QR</span>
              </button>
            </div>
          )}
        </div>

        {/* Asistencia de guardia */}
        <div className="space-y-2">
          <UbbSectionLabel text="Asistencia de guardia" />
          {activeGuardAlert ? (
            <StudentActiveGuardAlertCard
              detail={activeGuardAlert}
              onCancel={() => onCancelGuardAlert(activeGuardAlert.alert.id)}
              onResolve={() => onResolveGuardAlert(activeGuardAlert.alert.id)}
            />
          ) : (
            <UbbSectionCard>
              <div className="flex items-center gap-3 p-3.5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-[#FDF0F0] text-[#B91C1C]">
                  <BellRing className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-[#0F1B29]">¿Necesitas un guardia?</div>
                  <p className="text-xs text-[#4F6074]">
                    Envía una alarma al guardia más cercano al bicicletero.
                  </p>
                </div>
              </div>
              <div className="border-t border-[#D6E0EC] px-3.5 py-2.5">
                <button
                  type="button"
                  onClick={() => setShowCallGuard(true)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] border border-[#B91C1C]/65 bg-[#FDF0F0] py-2 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-[#FDE2E2]"
                >
                  <BellRing className="size-4" />
                  <span>Llamar a un guardia</span>
                </button>
              </div>
            </UbbSectionCard>
          )}
        </div>

        {/* Métricas compactas */}
        <UbbSectionCard>
          <div className="grid grid-cols-3 divide-x divide-[#D6E0EC] py-3">
            <button
              type="button"
              onClick={onOpenCampusMap}
              className="flex flex-col items-center px-2 hover:opacity-80"
            >
              <span className="text-[15px] font-bold text-[#002D54]">
                {totalAvailable}/{totalCapacity}
              </span>
              <span className="text-[11px] text-[#4F6074]">Cupos libres</span>
            </button>
            <div className="flex flex-col items-center px-2">
              <span className="text-[15px] font-bold text-[#0F1B29]">{stats.totalTrips}</span>
              <span className="text-[11px] text-[#4F6074]">Registros</span>
            </div>
            <div className="flex flex-col items-center px-2">
              <span className="text-[15px] font-bold text-[#0F1B29]">
                {formatTotalHours(stats.totalDurationMinutes)}
              </span>
              <span className="text-[11px] text-[#4F6074]">Tiempo total</span>
            </div>
          </div>
        </UbbSectionCard>

        {/* Vehículo principal */}
        <div className="space-y-2">
          <UbbSectionLabel
            text={`Vehículo registrado (${vehicles.length})`}
            trailing={
              <button
                type="button"
                onClick={onOpenVehicles}
                className="text-xs font-semibold text-[#002D54] hover:underline"
              >
                Gestionar
              </button>
            }
          />
          <UbbSectionCard onClick={onOpenVehicles}>
            {primaryVehicle ? (
              <div className="flex items-center gap-3 p-3.5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-[#EAF4FD] text-[#002D54]">
                  {primaryVehicle.tipo === "SCOOTER" ? (
                    <Zap className="size-5" />
                  ) : (
                    <Bike className="size-5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-[#0F1B29]">
                    {vehicleDisplayName(primaryVehicle)}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#4F6074]">
                    <VehicleColorDot colorName={primaryVehicle.color} />
                    <span className="truncate">
                      {primaryVehicle.color} · {vehicleTypeLabel(primaryVehicle.tipo)}
                      {primaryVehicle.numeroSerie ? ` · ${primaryVehicle.numeroSerie}` : ""}
                    </span>
                  </div>
                </div>
                <ChevronRight className="size-4 shrink-0 text-[#4F6074]" />
              </div>
            ) : (
              <div className="flex items-center justify-between p-3.5 text-sm font-medium text-[#002D54]">
                <span>Registrar bicicleta o scooter</span>
                <ChevronRight className="size-4 text-[#4F6074]" />
              </div>
            )}
          </UbbSectionCard>
        </div>

        {/* Datos de contacto */}
        <div className="space-y-2 pb-2">
          <UbbSectionLabel
            text="Datos de contacto"
            trailing={
              <button
                type="button"
                onClick={openEditProfile}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#002D54] hover:underline"
              >
                <Pencil className="size-3" />
                <span>Editar</span>
              </button>
            }
          />
          <UbbSectionCard>
            <div className="divide-y divide-[#D6E0EC]">
              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                <span className="text-[#4F6074]">Teléfono</span>
                <span className="truncate font-medium text-[#0F1B29]">{user.telefono}</span>
              </div>
              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                <span className="text-[#4F6074]">Correo UBB</span>
                <span className="truncate font-medium text-[#0F1B29]">
                  {user.correoInstitucional}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                <span className="text-[#4F6074]">Correo personal</span>
                <span className="truncate font-medium text-[#0F1B29]">{user.correoPersonal}</span>
              </div>
            </div>
          </UbbSectionCard>
        </div>
      </div>

      {showRetireConfirm && activeRecord && (
        <PhoneModal onClose={() => setShowRetireConfirm(false)}>
          <h3 className="text-base font-bold text-[#0F1B29]">Registrar salida</h3>
          <p className="mt-2 text-xs leading-relaxed text-[#4F6074]">
            ¿Confirmas el retiro de {vehicleDisplayName(activeRecord.vehicle)} del puesto #
            {activeRecord.record.spotNumber} ({activeRecord.rack?.nombre ?? "Campus UBB"})?
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowRetireConfirm(false)}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-[#4F6074]"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                setShowRetireConfirm(false);
                onCheckOut(activeRecord.record.id);
              }}
              className="rounded-lg bg-[#002D54] px-4 py-2 text-xs font-semibold text-white"
            >
              Confirmar salida
            </button>
          </div>
        </PhoneModal>
      )}

      {showEditProfile && (
        <PhoneModal onClose={() => setShowEditProfile(false)}>
          <h3 className="text-base font-bold text-[#0F1B29]">Editar contacto</h3>
          <div className="mt-3 space-y-2.5 text-xs">
            <div>
              <label className="font-medium text-[#4F6074]">Carrera</label>
              <input
                value={editCarrera}
                onChange={(e) => setEditCarrera(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-[#0F1B29]"
              />
            </div>
            <div>
              <label className="font-medium text-[#4F6074]">Teléfono</label>
              <input
                value={editTelefono}
                onChange={(e) => setEditTelefono(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-[#0F1B29]"
              />
            </div>
            <div>
              <label className="font-medium text-[#4F6074]">Correo personal</label>
              <input
                value={editCorreoPers}
                onChange={(e) => setEditCorreoPers(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-[#0F1B29]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowEditProfile(false)}
                className="rounded-lg px-3 py-2 font-semibold text-[#4F6074]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowEditProfile(false);
                  onUpdateProfile({
                    ...user,
                    carrera: editCarrera.trim() || user.carrera,
                    telefono: editTelefono.trim() || user.telefono,
                    correoPersonal: editCorreoPers.trim() || user.correoPersonal,
                  });
                }}
                className="rounded-lg bg-[#002D54] px-4 py-2 font-semibold text-white"
              >
                Guardar
              </button>
            </div>
          </div>
        </PhoneModal>
      )}

      {showCallGuard && racks.length > 0 && (
        <CallGuardDialog
          racks={racks}
          guards={guards}
          initialRackId={activeRecord?.record.rackId ?? racks[0].rack.id}
          initialSpotNumber={activeRecord?.record.spotNumber ?? null}
          onClose={() => setShowCallGuard(false)}
          onSubmit={(rackId, spot, reason, note, onErr) =>
            onCallGuard(rackId, spot, reason, note, () => setShowCallGuard(false), onErr)
          }
        />
      )}
    </div>
  );
}

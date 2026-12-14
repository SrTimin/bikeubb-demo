import { useMemo, useState } from "react";
import {
  AlertTriangle,
  BellRing,
  Bike,
  Camera,
  CheckCircle2,
  GraduationCap,
  LogOut,
  Plus,
  QrCode,
  Search,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import type {
  GuardAlertDetail,
  GuardVerifyResult,
  Incident,
  IncidentDetail,
  ParkingRecordDetail,
  RackAvailability,
  User,
} from "@/types/models";
import {
  formatDateTime,
  formatDurationShort,
  vehicleDisplayName,
} from "@/utils/formatters";
import {
  PhoneModal,
  UbbSectionCard,
  UbbSectionLabel,
  UbbStatusTag,
  UbbTopBar,
} from "@/components/UbbUi";
import { GuardDispatchAlertCard } from "@/components/GuardAlertComponents";

export function GuardDashboardScreen({
  guardUser,
  allGuards,
  allGuardAlerts,
  assignedAlerts,
  mutedAlertIds,
  activeRecords,
  racks,
  incidents,
  onSwitchGuard,
  onAcknowledgeAlert,
  onSilenceAlert,
  onResolveAlert,
  onSwitchToStudent,
  onReleaseByGuard,
  onQuickReportIncident,
  onLogout,
}: {
  guardUser: User;
  allGuards: User[];
  allGuardAlerts: GuardAlertDetail[];
  assignedAlerts: GuardAlertDetail[];
  mutedAlertIds: Set<number>;
  activeRecords: ParkingRecordDetail[];
  racks: RackAvailability[];
  incidents: IncidentDetail[];
  onSwitchGuard: (guardId: number) => void;
  onAcknowledgeAlert: (alertId: number) => void;
  onSilenceAlert: (alertId: number) => void;
  onResolveAlert: (alertId: number) => void;
  onSwitchToStudent: () => void;
  onReleaseByGuard: (recordId: number, note: string) => void;
  onQuickReportIncident: (rackId: number, spotNumber: number | null, recordId: number | null) => void;
  onLogout: () => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [releasingRecord, setReleasingRecord] = useState<ParkingRecordDetail | null>(null);
  const [releaseNote, setReleaseNote] = useState("Retiro verificado con credencial UBB");

  const totalCapacity = useMemo(
    () => Math.max(1, racks.reduce((acc, r) => acc + r.rack.capacidadTotal, 0)),
    [racks]
  );
  const occupancyPct = Math.floor((activeRecords.length * 100) / totalCapacity);
  const openIncidentsCount = useMemo(
    () => incidents.filter((i) => !i.incident.resolved).length,
    [incidents]
  );

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeRecords;
    return activeRecords.filter(
      (d) =>
        d.user?.nombre.toLowerCase().includes(q) ||
        d.user?.rut.toLowerCase().includes(q) ||
        vehicleDisplayName(d.vehicle).toLowerCase().includes(q) ||
        d.vehicle?.color.toLowerCase().includes(q) ||
        d.rack?.nombre.toLowerCase().includes(q) ||
        String(d.record.spotNumber).includes(q)
    );
  }, [activeRecords, searchQuery]);

  return (
    <div className="relative flex h-full flex-col bg-[#F4F7FA]">
      <UbbTopBar
        title="Control Campus"
        badgeText="GUARDIA"
        actions={
          <>
            <button
              type="button"
              onClick={onSwitchToStudent}
              title="Vista Estudiante"
              aria-label="Vista Estudiante"
              className="flex size-9 items-center justify-center rounded-full text-white hover:bg-white/10"
            >
              <GraduationCap className="size-[19px]" />
            </button>
            <button
              type="button"
              onClick={onLogout}
              title="Salir"
              aria-label="Salir"
              className="flex size-9 items-center justify-center rounded-full text-white hover:bg-white/10"
            >
              <LogOut className="size-[19px]" />
            </button>
          </>
        }
      />

      <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4 phone-scroll">
        {/* Selector de guardia en turno */}
        {allGuards.length > 1 && (
          <div className="space-y-1.5">
            <UbbSectionLabel
              text={`Guardia en turno · ${guardUser.guardZone || "Campus Concepción"}`}
            />
            <div className="flex gap-2 overflow-x-auto pb-0.5 no-scrollbar">
              {allGuards.map((g) => {
                const active = g.id === guardUser.id;
                const hasActive = allGuardAlerts.some(
                  (a) =>
                    a.alert.guardId === g.id &&
                    (a.alert.status === "PENDING" || a.alert.status === "EN_ROUTE")
                );
                const hasPending = allGuardAlerts.some(
                  (a) => a.alert.guardId === g.id && a.alert.status === "PENDING"
                );
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => g.id !== guardUser.id && onSwitchGuard(g.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-[#002D54] bg-[#EAF4FD] font-semibold text-[#002D54]"
                        : "border-[#D6E0EC] bg-white text-[#4F6074] hover:border-[#002D54]/40"
                    }`}
                  >
                    {hasActive && (
                      <BellRing
                        className={`size-3.5 ${
                          hasPending ? "animate-pulse text-[#B91C1C]" : "text-[#15803D]"
                        }`}
                      />
                    )}
                    <span>{g.nombre.split(" ")[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Llamados asignados al guardia más cercano */}
        {assignedAlerts.length > 0 && (
          <div className="space-y-2">
            <UbbSectionLabel text={`Llamados asignados (${assignedAlerts.length})`} />
            {assignedAlerts.map((detail) => (
              <GuardDispatchAlertCard
                key={detail.alert.id}
                detail={detail}
                isMuted={mutedAlertIds.has(detail.alert.id)}
                onAcknowledge={() => onAcknowledgeAlert(detail.alert.id)}
                onSilence={() => onSilenceAlert(detail.alert.id)}
                onResolve={() => onResolveAlert(detail.alert.id)}
              />
            ))}
          </div>
        )}

        {/* Resumen institucional */}
        <div className="grid grid-cols-3 divide-x divide-white/15 rounded-xl border border-[#001D38] bg-[#002D54] py-3.5 text-white">
          <div className="flex flex-col items-center px-2">
            <span className="text-[15px] font-bold">{activeRecords.length}</span>
            <span className="text-[11px] text-white/70">Estacionadas</span>
          </div>
          <div className="flex flex-col items-center px-2">
            <span className="text-[15px] font-bold">{occupancyPct}%</span>
            <span className="text-[11px] text-white/70">Ocupación</span>
          </div>
          <div className="flex flex-col items-center px-2">
            <span
              className={`text-[15px] font-bold ${
                openIncidentsCount > 0 ? "text-[#3898EC]" : "text-white"
              }`}
            >
              {openIncidentsCount}
            </span>
            <span className="text-[11px] text-white/70">Alertas abiertas</span>
          </div>
        </div>

        {/* Buscador */}
        <div className="flex items-center gap-2 rounded-[10px] border border-[#D6E0EC] bg-white px-3 py-2">
          <Search className="size-4 shrink-0 text-[#4F6074]" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar estudiante, RUT, vehículo o puesto..."
            className="w-full bg-transparent text-xs text-[#0F1B29] placeholder:text-[#4F6074]/70 focus:outline-none"
          />
        </div>

        <UbbSectionLabel text={`Vehículos estacionados (${filteredRecords.length})`} />

        {filteredRecords.length === 0 ? (
          <UbbSectionCard className="p-6 text-center text-xs text-[#4F6074]">
            No se encontraron registros activos
          </UbbSectionCard>
        ) : (
          filteredRecords.map((detail) => (
            <UbbSectionCard key={detail.record.id}>
              <div className="space-y-1.5 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <UbbStatusTag
                    text={`${detail.rack?.codigo ?? "UBB"} · PUESTO #${detail.record.spotNumber}`}
                    tone="navy"
                  />
                  <span className="text-[11px] text-[#4F6074]">
                    Hace {formatDurationShort(detail.durationMillis)}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[#0F1B29]">
                  {detail.user?.nombre ?? "Estudiante"}
                </div>
                <div className="text-xs text-[#4F6074]">
                  {detail.user?.carrera} · RUT {detail.user?.rut ?? "-"}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[#0F1B29]">
                  <Bike className="size-3.5 text-[#4F6074]" />
                  <span>
                    {vehicleDisplayName(detail.vehicle)} · {detail.vehicle?.color ?? "-"}
                  </span>
                </div>
                {detail.user?.telefono && (
                  <div className="text-[11px] text-[#4F6074]">Tel: {detail.user.telefono}</div>
                )}
              </div>

              <div className="flex gap-2 border-t border-[#D6E0EC] px-3 py-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onQuickReportIncident(
                      detail.record.rackId,
                      detail.record.spotNumber,
                      detail.record.id
                    )
                  }
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#D6E0EC] bg-white py-2 text-xs font-semibold text-[#002D54] hover:bg-[#F4F7FA]"
                >
                  <AlertTriangle className="size-3.5" />
                  <span>Incidencia</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReleaseNote("Retiro verificado con credencial UBB");
                    setReleasingRecord(detail);
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#002D54] py-2 text-xs font-semibold text-white hover:bg-[#001D38]"
                >
                  <ShieldCheck className="size-3.5" />
                  <span>Validar retiro</span>
                </button>
              </div>
            </UbbSectionCard>
          ))
        )}
      </div>

      {releasingRecord && (
        <PhoneModal onClose={() => setReleasingRecord(null)}>
          <h3 className="text-base font-bold text-[#0F1B29]">Validar retiro</h3>
          <div className="mt-2 space-y-1 text-xs text-[#4F6074]">
            <div>
              <strong className="text-[#0F1B29]">Estudiante:</strong>{" "}
              {releasingRecord.user?.nombre ?? "-"}
            </div>
            <div>
              <strong className="text-[#0F1B29]">Vehículo:</strong>{" "}
              {vehicleDisplayName(releasingRecord.vehicle)} ({releasingRecord.vehicle?.color})
            </div>
            <div>
              <strong className="text-[#0F1B29]">Puesto:</strong> #
              {releasingRecord.record.spotNumber} ({releasingRecord.rack?.nombre})
            </div>
          </div>
          <input
            value={releaseNote}
            onChange={(e) => setReleaseNote(e.target.value)}
            placeholder="Observación"
            className="mt-3 w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-xs text-[#0F1B29]"
          />
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReleasingRecord(null)}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-[#4F6074]"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                const id = releasingRecord.record.id;
                setReleasingRecord(null);
                onReleaseByGuard(id, releaseNote);
              }}
              className="rounded-lg bg-[#002D54] px-4 py-2 text-xs font-semibold text-white"
            >
              Confirmar
            </button>
          </div>
        </PhoneModal>
      )}
    </div>
  );
}

export function GuardVerifyScreen({
  activeRecords,
  verifyResult,
  onVerifyQr,
  onClearResult,
  onReleaseByGuard,
}: {
  activeRecords: ParkingRecordDetail[];
  verifyResult: GuardVerifyResult | null;
  onVerifyQr: (raw: string) => void;
  onClearResult: () => void;
  onReleaseByGuard: (recordId: number, note: string) => void;
}) {
  const [codeInput, setCodeInput] = useState("UBB-BICI-Estacionamiento:24");

  return (
    <div className="flex h-full flex-col bg-[#F4F7FA]">
      <UbbTopBar title="Verificar QR" />

      <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4 phone-scroll">
        <UbbSectionCard className="space-y-3 p-4">
          <button
            type="button"
            onClick={() => onVerifyQr(codeInput)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#002D54] py-2.5 text-xs font-semibold text-white hover:bg-[#001D38]"
          >
            <Camera className="size-4" />
            <span>Simular escaneo con cámara</span>
          </button>

          {activeRecords.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] text-[#4F6074]">Puestos ocupados ahora:</div>
              <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                {activeRecords.map((rec) => {
                  const code = `UBB-BICI-Estacionamiento:${rec.record.spotNumber}`;
                  const active = codeInput.endsWith(`:${rec.record.spotNumber}`);
                  return (
                    <button
                      key={rec.record.id}
                      type="button"
                      onClick={() => {
                        setCodeInput(code);
                        onVerifyQr(code);
                      }}
                      className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                        active
                          ? "border-[#002D54] bg-[#EAF4FD] font-semibold text-[#002D54]"
                          : "border-[#D6E0EC] bg-white text-[#4F6074]"
                      }`}
                    >
                      {rec.rack?.codigo ?? "UBB"} #{rec.record.spotNumber}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="text-[11px] font-medium text-[#4F6074]">
              Código QR o número de puesto
            </label>
            <input
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              className="mt-1 w-full rounded-[10px] border border-[#D6E0EC] px-3 py-2 text-xs text-[#0F1B29]"
            />
          </div>

          <button
            type="button"
            onClick={() => onVerifyQr(codeInput)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] border border-[#002D54] py-2.5 text-xs font-semibold text-[#002D54] hover:bg-[#EAF4FD]"
          >
            <QrCode className="size-4" />
            <span>Consultar puesto</span>
          </button>
        </UbbSectionCard>

        {verifyResult?.type === "OCCUPIED" && (
          <UbbSectionCard className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#0F1B29]">
                Puesto #{verifyResult.detail.record.spotNumber} ·{" "}
                {verifyResult.detail.rack?.nombre}
              </span>
              <UbbStatusTag text="Verificado" tone="success" />
            </div>

            <div className="h-px bg-[#D6E0EC]" />

            <div className="flex items-start gap-2">
              <UserIcon className="mt-0.5 size-4 text-[#4F6074]" />
              <div>
                <div className="text-xs font-semibold text-[#0F1B29]">
                  {verifyResult.detail.user?.nombre}
                </div>
                <div className="text-[11px] text-[#4F6074]">
                  {verifyResult.detail.user?.carrera} · RUT {verifyResult.detail.user?.rut}
                </div>
                <div className="text-[11px] text-[#4F6074]">
                  {verifyResult.detail.user?.telefono} ·{" "}
                  {verifyResult.detail.user?.correoInstitucional}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Bike className="mt-0.5 size-4 text-[#4F6074]" />
              <div>
                <div className="text-xs font-medium text-[#0F1B29]">
                  {vehicleDisplayName(verifyResult.detail.vehicle)} ·{" "}
                  {verifyResult.detail.vehicle?.color}
                </div>
                {verifyResult.detail.vehicle?.numeroSerie && (
                  <div className="font-mono text-[11px] text-[#4F6074]">
                    Serie: {verifyResult.detail.vehicle.numeroSerie}
                  </div>
                )}
              </div>
            </div>

            <div className="text-[11px] text-[#4F6074]">
              Ingreso: {formatDateTime(verifyResult.detail.record.checkInMillis)}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClearResult}
                className="flex-1 rounded-lg border border-[#D6E0EC] py-2 text-xs font-semibold text-[#4F6074]"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() =>
                  onReleaseByGuard(
                    verifyResult.detail.record.id,
                    "Retiro verificado mediante escaneo de guardia"
                  )
                }
                className="flex-1 rounded-lg bg-[#002D54] py-2 text-xs font-semibold text-white"
              >
                Validar retiro
              </button>
            </div>
          </UbbSectionCard>
        )}

        {verifyResult?.type === "EMPTY" && (
          <UbbSectionCard className="p-4">
            <div className="text-sm font-semibold text-[#15803D]">
              Puesto #{verifyResult.spotNumber} libre
            </div>
            <p className="mt-1 text-xs text-[#4F6074]">
              {verifyResult.rack.nombre} ({verifyResult.rack.zona}) no registra vehículo activo.
            </p>
          </UbbSectionCard>
        )}

        {verifyResult?.type === "INVALID" && (
          <UbbSectionCard className="p-4 text-xs font-medium text-[#B91C1C]">
            {verifyResult.reason}
          </UbbSectionCard>
        )}
      </div>
    </div>
  );
}

type IncidentFilter = "OPEN" | "RESOLVED" | "ALL";

export function GuardIncidentsScreen({
  incidents,
  racks,
  prefill,
  onClearPrefill,
  onCreateIncident,
  onToggleResolved,
}: {
  incidents: IncidentDetail[];
  racks: RackAvailability[];
  prefill: { rackId: number; spotNumber: number | null; recordId: number | null } | null;
  onClearPrefill: () => void;
  onCreateIncident: (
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
  ) => void;
  onToggleResolved: (incident: Incident) => void;
}) {
  const [filter, setFilter] = useState<IncidentFilter>("OPEN");
  const [showCreate, setShowCreate] = useState(Boolean(prefill));

  const [rackId, setRackId] = useState<number>(prefill?.rackId ?? racks[0]?.rack.id ?? 1);
  const [spotText, setSpotText] = useState(prefill?.spotNumber ? String(prefill.spotNumber) : "");
  const [tipo, setTipo] = useState("Candado mal asegurado");
  const [severity, setSeverity] = useState<"BAJA" | "MEDIA" | "ALTA">("MEDIA");
  const [desc, setDesc] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === "OPEN") return incidents.filter((i) => !i.incident.resolved);
    if (filter === "RESOLVED") return incidents.filter((i) => i.incident.resolved);
    return incidents;
  }, [incidents, filter]);

  const openModal = () => {
    setRackId(prefill?.rackId ?? racks[0]?.rack.id ?? 1);
    setSpotText(prefill?.spotNumber ? String(prefill.spotNumber) : "");
    setDesc("");
    setErr(null);
    setShowCreate(true);
  };

  return (
    <div className="relative flex h-full flex-col bg-[#F4F7FA]">
      <UbbTopBar title="Incidencias" />

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 pb-20 phone-scroll">
        <div className="flex gap-2">
          {(
            [
              ["OPEN", "Abiertas"],
              ["RESOLVED", "Resueltas"],
              ["ALL", "Todas"],
            ] as [IncidentFilter, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                filter === id
                  ? "border-[#002D54] bg-[#EAF4FD] font-semibold text-[#002D54]"
                  : "border-[#D6E0EC] bg-white text-[#4F6074]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <UbbSectionCard className="flex flex-col items-center p-6 text-center">
            <CheckCircle2 className="size-7 text-[#15803D]" />
            <p className="mt-1.5 text-xs text-[#4F6074]">Sin incidencias en esta categoría</p>
          </UbbSectionCard>
        ) : (
          filtered.map((item) => {
            const inc = item.incident;
            const tone = inc.resolved
              ? "success"
              : inc.severity === "ALTA"
              ? "danger"
              : inc.severity === "MEDIA"
              ? "warning"
              : "navy";
            return (
              <UbbSectionCard key={inc.id}>
                <div className="space-y-1.5 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-[#0F1B29]">
                      {inc.tipo}
                    </span>
                    <UbbStatusTag text={inc.resolved ? "Resuelta" : inc.severity} tone={tone} />
                  </div>
                  <div className="text-[11px] font-medium text-[#002D54]">
                    {item.rack?.nombre ?? "Campus UBB"}
                    {inc.spotNumber ? ` · Puesto #${inc.spotNumber}` : ""}
                  </div>
                  <p className="text-xs leading-relaxed text-[#0F1B29]">{inc.descripcion}</p>
                </div>
                <div className="flex items-center justify-between border-t border-[#D6E0EC] px-3.5 py-2 text-[11px]">
                  <span className="truncate text-[#4F6074]">
                    {inc.reporterName} · {formatDateTime(inc.createdAtMillis)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleResolved(inc)}
                    className="shrink-0 font-semibold text-[#002D54] hover:underline"
                  >
                    {inc.resolved ? "Reabrir" : "Resolver"}
                  </button>
                </div>
              </UbbSectionCard>
            );
          })
        )}
      </div>

      <button
        type="button"
        onClick={openModal}
        aria-label="Nueva incidencia"
        className="absolute right-4 bottom-4 flex size-12 items-center justify-center rounded-2xl bg-[#002D54] text-white shadow-lg hover:bg-[#001D38]"
      >
        <Plus className="size-5" />
      </button>

      {showCreate && (
        <PhoneModal
          onClose={() => {
            setShowCreate(false);
            onClearPrefill();
          }}
        >
          <h3 className="text-base font-bold text-[#0F1B29]">Registrar incidencia</h3>
          <div className="mt-3 space-y-2.5 text-xs">
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {racks.map((r) => (
                <button
                  key={r.rack.id}
                  type="button"
                  onClick={() => setRackId(r.rack.id)}
                  className={`shrink-0 rounded-lg border px-2.5 py-1 font-semibold ${
                    rackId === r.rack.id
                      ? "border-[#002D54] bg-[#EAF4FD] text-[#002D54]"
                      : "border-[#D6E0EC] text-[#4F6074]"
                  }`}
                >
                  {r.rack.codigo}
                </button>
              ))}
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {["Candado mal asegurado", "Fuera de horario", "Daño en bicicletero", "Seguridad"].map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTipo(t)}
                    className={`shrink-0 rounded-lg border px-2.5 py-1 ${
                      tipo === t
                        ? "border-[#002D54] bg-[#EAF4FD] font-semibold text-[#002D54]"
                        : "border-[#D6E0EC] text-[#4F6074]"
                    }`}
                  >
                    {t}
                  </button>
                )
              )}
            </div>

            <input
              placeholder="Puesto # (opcional)"
              value={spotText}
              onChange={(e) => setSpotText(e.target.value.replace(/\D/g, ""))}
              className="w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-[#0F1B29]"
            />

            <div className="flex gap-2">
              {(["BAJA", "MEDIA", "ALTA"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSeverity(s)}
                  className={`rounded-lg border px-3 py-1 font-semibold ${
                    severity === s
                      ? "border-[#002D54] bg-[#EAF4FD] text-[#002D54]"
                      : "border-[#D6E0EC] text-[#4F6074]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              placeholder="Descripción *"
              value={desc}
              onChange={(e) => {
                setDesc(e.target.value);
                setErr(null);
              }}
              className="w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-[#0F1B29]"
            />

            {err && <p className="font-medium text-[#B91C1C]">{err}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowCreate(false);
                  onClearPrefill();
                }}
                className="rounded-lg px-3 py-2 font-semibold text-[#4F6074]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() =>
                  onCreateIncident(
                    {
                      rackId,
                      spotNumber: spotText ? Number(spotText) : null,
                      recordId: prefill?.recordId ?? null,
                      tipo,
                      descripcion: desc,
                      severity,
                    },
                    () => {
                      setShowCreate(false);
                      onClearPrefill();
                    },
                    setErr
                  )
                }
                className="rounded-lg bg-[#002D54] px-4 py-2 font-semibold text-white"
              >
                Registrar
              </button>
            </div>
          </div>
        </PhoneModal>
      )}
    </div>
  );
}

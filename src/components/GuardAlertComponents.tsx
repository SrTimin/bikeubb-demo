import { useMemo, useState } from "react";
import {
  BellOff,
  BellRing,
  Footprints,
  MapPin,
  Shield,
  User as UserIcon,
} from "lucide-react";
import type { GuardAlertDetail, RackAvailability, User } from "@/types/models";
import { findNearestGuard, formatTimeOnly } from "@/utils/formatters";
import { PhoneModal, UbbStatusTag } from "@/components/UbbUi";

const REASONS = [
  "Asistencia en bicicletero",
  "Candado atascado",
  "Situación sospechosa",
  "Problema con QR / retiro",
];

export function CallGuardDialog({
  racks,
  guards,
  initialRackId,
  initialSpotNumber,
  onClose,
  onSubmit,
}: {
  racks: RackAvailability[];
  guards: User[];
  initialRackId: number | null;
  initialSpotNumber: number | null;
  onClose: () => void;
  onSubmit: (
    rackId: number,
    spotNumber: number | null,
    reason: string,
    note: string,
    onError: (err: string) => void
  ) => void;
}) {
  const [selectedRackId, setSelectedRackId] = useState<number>(
    initialRackId ?? racks[0]?.rack.id ?? 1
  );
  const [selectedReason, setSelectedReason] = useState(REASONS[0]);
  const [note, setNote] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedRack = useMemo(
    () => racks.find((r) => r.rack.id === selectedRackId)?.rack ?? null,
    [racks, selectedRackId]
  );

  const nearestPreview = useMemo(
    () => (selectedRack ? findNearestGuard(guards, selectedRack) : null),
    [guards, selectedRack]
  );

  return (
    <PhoneModal onClose={onClose}>
      <div className="flex flex-col items-center text-center">
        <div className="flex size-11 items-center justify-center rounded-full bg-[#FDF0F0] text-[#B91C1C]">
          <BellRing className="size-5" />
        </div>
        <h2 className="mt-2.5 text-lg font-bold text-[#0F1B29]">Llamar a un guardia</h2>
        <p className="mt-1 text-xs leading-relaxed text-[#4F6074]">
          Selecciona el bicicletero. Se activará una alarma en el teléfono del guardia más cercano.
        </p>
      </div>

      <div className="mt-4 space-y-3">
        <div>
          <label className="text-xs font-semibold text-[#0F1B29]">Bicicletero:</label>
          <div className="mt-1.5 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {racks.map((item) => {
              const selected = item.rack.id === selectedRackId;
              return (
                <button
                  key={item.rack.id}
                  type="button"
                  onClick={() => {
                    setSelectedRackId(item.rack.id);
                    setErrorMsg(null);
                  }}
                  className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    selected
                      ? "border-[#002D54] bg-[#EAF4FD] text-[#002D54]"
                      : "border-[#D6E0EC] bg-white text-[#4F6074] hover:border-[#002D54]/40"
                  }`}
                >
                  {item.rack.codigo}
                </button>
              );
            })}
          </div>
          {selectedRack && (
            <p className="mt-1 text-[11px] font-medium text-[#002D54]">
              {selectedRack.nombre} · {selectedRack.zona}
            </p>
          )}
        </div>

        {nearestPreview && (
          <div className="flex items-center gap-2.5 rounded-xl border border-[#3898EC]/35 bg-[#EAF4FD] p-2.5">
            <Shield className="size-5 shrink-0 text-[#002D54]" />
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-[#002D54]">
                Guardia más cercano: {nearestPreview.guard.nombre}
              </div>
              <div className="truncate text-[11px] text-[#4F6074]">
                {nearestPreview.guard.guardZone} · ~{nearestPreview.distanceMeters} m
              </div>
            </div>
          </div>
        )}

        <div>
          <label className="text-xs font-semibold text-[#0F1B29]">Motivo:</label>
          <div className="mt-1.5 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {REASONS.map((reason) => {
              const selected = reason === selectedReason;
              return (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setSelectedReason(reason)}
                  className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    selected
                      ? "border-[#002D54] bg-[#EAF4FD] font-semibold text-[#002D54]"
                      : "border-[#D6E0EC] bg-white text-[#4F6074]"
                  }`}
                >
                  {reason}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-[#0F1B29]">
            Detalle adicional (opcional)
          </label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ej. Estoy junto al acceso norte..."
            className="mt-1 w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-xs text-[#0F1B29] placeholder:text-[#4F6074]/60 focus:border-[#002D54] focus:outline-none"
          />
        </div>

        {errorMsg && <p className="text-xs font-medium text-[#B91C1C]">{errorMsg}</p>}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-2 text-xs font-semibold text-[#4F6074] hover:bg-[#F4F7FA]"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              const spot = selectedRackId === initialRackId ? initialSpotNumber : null;
              onSubmit(selectedRackId, spot, selectedReason, note, setErrorMsg);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#991B1B]"
          >
            <BellRing className="size-3.5" />
            <span>Enviar alarma</span>
          </button>
        </div>
      </div>
    </PhoneModal>
  );
}

export function StudentActiveGuardAlertCard({
  detail,
  onCancel,
  onResolve,
}: {
  detail: GuardAlertDetail;
  onCancel: () => void;
  onResolve: () => void;
}) {
  const isEnRoute = detail.alert.status === "EN_ROUTE";
  return (
    <div
      className={`overflow-hidden rounded-xl border ${
        isEnRoute
          ? "border-[#15803D]/40 bg-[#ECF8F0]"
          : "border-[#B45309]/40 bg-[#FEF6E7]"
      }`}
    >
      <div className="flex">
        <div className={`w-1 shrink-0 ${isEnRoute ? "bg-[#15803D]" : "bg-[#B45309]"}`} />
        <div className="flex-1 space-y-2 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <UbbStatusTag
              text={isEnRoute ? "GUARDIA EN CAMINO" : "ALARMA ENVIADA"}
              tone={isEnRoute ? "success" : "warning"}
            />
            <span className="text-[11px] text-[#4F6074]">
              {formatTimeOnly(detail.alert.createdAtMillis)} hrs
            </span>
          </div>

          <div>
            <div className="text-sm font-bold text-[#0F1B29]">
              {detail.rack?.nombre ?? "Bicicletero UBB"}
            </div>
            <div className="text-xs font-medium text-[#0F1B29]">
              Guardia asignado: {detail.guard?.nombre ?? "Guardia UBB"} (~
              {detail.alert.distanceMeters} m)
            </div>
            <div className="mt-0.5 text-[11px] text-[#4F6074]">
              Sector: {detail.guard?.guardZone} · {detail.alert.reason}
            </div>
          </div>

          {isEnRoute ? (
            <button
              type="button"
              onClick={onResolve}
              className="w-full rounded-lg bg-[#15803D] py-2 text-xs font-semibold text-white hover:bg-[#166534]"
            >
              Ya fui atendido
            </button>
          ) : (
            <button
              type="button"
              onClick={onCancel}
              className="w-full rounded-lg border border-[#B45309]/50 bg-white py-2 text-xs font-semibold text-[#B45309] hover:bg-[#FEF6E7]"
            >
              Cancelar llamado
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function GuardIncomingAlarmDialog({
  detail,
  isMuted,
  onAcknowledge,
  onSilence,
}: {
  detail: GuardAlertDetail;
  isMuted: boolean;
  onAcknowledge: () => void;
  onSilence: () => void;
}) {
  return (
    <PhoneModal onClose={onSilence}>
      <div className="flex flex-col items-center text-center">
        <div className="flex size-14 animate-pulse items-center justify-center rounded-full bg-[#B91C1C]/15 text-[#B91C1C]">
          <BellRing className="size-7" />
        </div>
        <h2 className="mt-2.5 text-base font-extrabold tracking-tight text-[#B91C1C]">
          ¡ALARMA DE BICICLETERO!
        </h2>
        <div className="mt-1.5">
          <UbbStatusTag
            text={`GUARDIA MÁS CERCANO · ~${detail.alert.distanceMeters} m`}
            tone="danger"
          />
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <div className="rounded-xl border border-[#B91C1C]/35 bg-[#FDF0F0] p-3">
          <div className="flex items-center gap-1.5 text-sm font-bold text-[#B91C1C]">
            <MapPin className="size-4 shrink-0" />
            <span>
              {detail.rack?.nombre ?? "Bicicletero UBB"}
              {detail.alert.spotNumber ? ` · Puesto #${detail.alert.spotNumber}` : ""}
            </span>
          </div>
          {detail.rack?.zona && (
            <p className="mt-0.5 text-xs text-[#4F6074]">{detail.rack.zona}</p>
          )}
        </div>

        <div className="flex items-start gap-2">
          <UserIcon className="mt-0.5 size-4 shrink-0 text-[#4F6074]" />
          <div>
            <div className="text-xs font-semibold text-[#0F1B29]">
              {detail.student?.nombre ?? "Estudiante UBB"}
            </div>
            <div className="text-[11px] text-[#4F6074]">
              {detail.student?.carrera} · {detail.student?.telefono}
            </div>
          </div>
        </div>

        <div className="border-t border-[#D6E0EC] pt-2.5">
          <div className="text-xs font-semibold text-[#0F1B29]">
            Motivo: {detail.alert.reason}
          </div>
          {detail.alert.note && (
            <p className="mt-0.5 text-xs text-[#4F6074]">Detalle: {detail.alert.note}</p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onSilence}
            className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-[#002D54] hover:bg-[#F4F7FA]"
          >
            <BellOff className="size-3.5" />
            <span>{isMuted ? "Cerrar" : "Silenciar"}</span>
          </button>
          <button
            type="button"
            onClick={onAcknowledge}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#B91C1C] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#991B1B]"
          >
            <Footprints className="size-3.5" />
            <span>Acudir ahora</span>
          </button>
        </div>
      </div>
    </PhoneModal>
  );
}

export function GuardDispatchAlertCard({
  detail,
  isMuted,
  onAcknowledge,
  onSilence,
  onResolve,
}: {
  detail: GuardAlertDetail;
  isMuted: boolean;
  onAcknowledge: () => void;
  onSilence: () => void;
  onResolve: () => void;
}) {
  const isPending = detail.alert.status === "PENDING";
  return (
    <div
      className={`overflow-hidden rounded-xl border ${
        isPending
          ? "border-[#B91C1C]/50 bg-[#FDF0F0]"
          : "border-[#15803D]/45 bg-[#ECF8F0]"
      }`}
    >
      <div className="flex">
        <div className={`w-1.5 shrink-0 ${isPending ? "bg-[#B91C1C]" : "bg-[#15803D]"}`} />
        <div className="flex-1 space-y-2 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <UbbStatusTag
              text={
                isPending
                  ? `ALARMA ACTIVA · ~${detail.alert.distanceMeters} m`
                  : `EN CAMINO · ~${detail.alert.distanceMeters} m`
              }
              tone={isPending ? "danger" : "success"}
            />
            <span className="text-[11px] text-[#4F6074]">
              {formatTimeOnly(detail.alert.createdAtMillis)} hrs
            </span>
          </div>

          <div>
            <div className="text-sm font-bold text-[#0F1B29]">
              {detail.rack?.nombre ?? "Bicicletero UBB"}
              {detail.alert.spotNumber ? ` · Puesto #${detail.alert.spotNumber}` : ""}
            </div>
            <div className="text-xs font-medium text-[#0F1B29]">
              {detail.student?.nombre ?? "Estudiante"} · {detail.alert.reason}
            </div>
            {detail.alert.note && (
              <p className="mt-0.5 text-xs text-[#4F6074]">{detail.alert.note}</p>
            )}
            {detail.student?.telefono && (
              <div className="mt-0.5 text-[11px] text-[#4F6074]">
                Tel: {detail.student.telefono}
              </div>
            )}
          </div>

          {isPending ? (
            <div className="flex gap-2">
              {!isMuted && (
                <button
                  type="button"
                  onClick={onSilence}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#B91C1C]/50 bg-white py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#FDF0F0]"
                >
                  <BellOff className="size-3.5" />
                  <span>Silenciar</span>
                </button>
              )}
              <button
                type="button"
                onClick={onAcknowledge}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#B91C1C] py-2 text-xs font-bold text-white hover:bg-[#991B1B]"
              >
                <Footprints className="size-3.5" />
                <span>Acudir ahora</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onResolve}
              className="w-full rounded-lg bg-[#15803D] py-2 text-xs font-bold text-white hover:bg-[#166534]"
            >
              Marcar como atendida
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

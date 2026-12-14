import { useMemo, useState } from "react";
import { Bike, History } from "lucide-react";
import type { ParkingRecordDetail, StudentStats } from "@/types/models";
import {
  formatDateTime,
  formatDurationShort,
  formatTotalHours,
  vehicleDisplayName,
} from "@/utils/formatters";
import { UbbSectionCard, UbbStatusTag, UbbTopBar } from "@/components/UbbUi";

type HistoryFilter = "ALL" | "ACTIVE" | "COMPLETED";

export function HistoryScreen({
  records,
  stats,
  onCheckOut,
}: {
  records: ParkingRecordDetail[];
  stats: StudentStats;
  onCheckOut: (recordId: number) => void;
}) {
  const [filter, setFilter] = useState<HistoryFilter>("ALL");

  const filtered = useMemo(() => {
    if (filter === "ACTIVE") return records.filter((r) => r.record.status === "ACTIVE");
    if (filter === "COMPLETED") return records.filter((r) => r.record.status !== "ACTIVE");
    return records;
  }, [records, filter]);

  return (
    <div className="flex h-full flex-col bg-[#F4F7FA]">
      <UbbTopBar title="Historial" />

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 phone-scroll">
        {/* Resumen UBB */}
        <div className="overflow-hidden rounded-xl border border-[#001D38] bg-[#002D54] text-white">
          <div className="grid grid-cols-3 divide-x divide-white/15 py-3.5">
            <div className="flex flex-col items-center px-2">
              <span className="text-[15px] font-bold">{stats.totalTrips}</span>
              <span className="text-[11px] text-white/70">Registros</span>
            </div>
            <div className="flex flex-col items-center px-2">
              <span className="text-[15px] font-bold">
                {formatTotalHours(stats.totalDurationMinutes)}
              </span>
              <span className="text-[11px] text-white/70">Acumulado</span>
            </div>
            <div className="flex flex-col items-center px-2">
              <span className="text-[15px] font-bold text-[#3898EC]">
                {stats.estimatedCo2SavedKg} kg
              </span>
              <span className="text-[11px] text-white/70">CO₂ estimado</span>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-white/12 px-3.5 py-2.5 text-xs">
            <span className="text-white/75">Bicicletero frecuente</span>
            <span className="font-semibold text-white">{stats.favoriteRackName}</span>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex gap-2">
          {(
            [
              ["ALL", "Todos"],
              ["ACTIVE", "Activos"],
              ["COMPLETED", "Completados"],
            ] as [HistoryFilter, string][]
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
            <History className="size-7 text-[#4F6074]" />
            <p className="mt-1.5 text-xs text-[#4F6074]">Sin registros en esta vista</p>
          </UbbSectionCard>
        ) : (
          filtered.map((detail) => {
            const isActive = detail.record.status === "ACTIVE";
            const tone =
              detail.record.status === "ACTIVE"
                ? "success"
                : detail.record.status === "GUARD_RELEASED"
                ? "sky"
                : "navy";
            const label =
              detail.record.status === "ACTIVE"
                ? "Activo"
                : detail.record.status === "GUARD_RELEASED"
                ? "Validado guardia"
                : "Completado";

            return (
              <UbbSectionCard key={detail.record.id} className="space-y-2 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-[#0F1B29]">
                    {detail.rack?.nombre ?? "Campus UBB"} · Puesto #{detail.record.spotNumber}
                  </span>
                  <UbbStatusTag text={label} tone={tone} />
                </div>

                <div className="flex items-center gap-1.5 text-xs text-[#0F1B29]">
                  <Bike className="size-3.5 text-[#4F6074]" />
                  <span>
                    {vehicleDisplayName(detail.vehicle)} · {detail.vehicle?.color ?? "-"}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#4F6074]">
                  <span>{formatDateTime(detail.record.checkInMillis)}</span>
                  <span className="font-semibold text-[#0F1B29]">
                    {formatDurationShort(detail.durationMillis)}
                  </span>
                </div>

                {detail.record.guardNote && (
                  <p className="text-xs text-[#4F6074]">Nota: {detail.record.guardNote}</p>
                )}

                {isActive && (
                  <button
                    type="button"
                    onClick={() => onCheckOut(detail.record.id)}
                    className="w-full rounded-[10px] border border-[#B91C1C]/60 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#FDF0F0]"
                  >
                    Registrar salida
                  </button>
                )}
              </UbbSectionCard>
            );
          })
        )}
      </div>
    </div>
  );
}

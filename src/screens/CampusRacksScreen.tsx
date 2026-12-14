import { useMemo, useState } from "react";
import { BellRing, X } from "lucide-react";
import type { GuardAlertDetail, RackAvailability, User } from "@/types/models";
import { occupancyColorHex } from "@/utils/formatters";
import { UbbSectionCard, UbbStatusTag, UbbTopBar } from "@/components/UbbUi";
import { CallGuardDialog } from "@/components/GuardAlertComponents";

type RackFilter = "ALL" | "ROOF" | "GUARD" | "CAMERAS";

const FILTERS: { id: RackFilter; label: string }[] = [
  { id: "ALL", label: "Todos" },
  { id: "ROOF", label: "Con techo" },
  { id: "GUARD", label: "Con guardia" },
  { id: "CAMERAS", label: "Con cámaras" },
];

export function CampusRacksScreen({
  currentUserId,
  racks,
  guards,
  activeGuardAlert,
  onCallGuard,
  onSelectSpotToScan,
}: {
  currentUserId: number;
  racks: RackAvailability[];
  guards: User[];
  activeGuardAlert: GuardAlertDetail | null;
  onCallGuard: (
    rackId: number,
    spotNumber: number | null,
    reason: string,
    note: string,
    onSuccess: () => void,
    onError: (err: string) => void
  ) => void;
  onSelectSpotToScan: (qrCode: string) => void;
}) {
  const [selectedFilter, setSelectedFilter] = useState<RackFilter>("ALL");
  const [inspectedRackId, setInspectedRackId] = useState<number | null>(null);
  const [callGuardRackId, setCallGuardRackId] = useState<number | null>(null);

  const filteredRacks = useMemo(() => {
    switch (selectedFilter) {
      case "ROOF":
        return racks.filter((r) => r.rack.tieneTecho);
      case "GUARD":
        return racks.filter((r) => r.rack.tieneGuardia);
      case "CAMERAS":
        return racks.filter((r) => r.rack.tieneCamaras);
      default:
        return racks;
    }
  }, [racks, selectedFilter]);

  const inspectedRack = useMemo(
    () => racks.find((r) => r.rack.id === inspectedRackId) ?? null,
    [racks, inspectedRackId]
  );

  const tagTone = (ratio: number): "danger" | "warning" | "success" => {
    if (ratio >= 0.85) return "danger";
    if (ratio >= 0.55) return "warning";
    return "success";
  };

  return (
    <div className="relative flex h-full flex-col bg-[#F4F7FA]">
      <UbbTopBar title="Bicicleteros" />

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 phone-scroll">
        {/* Plano esquemático interactivo del campus */}
        <UbbSectionCard className="p-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-sm font-semibold text-[#0F1B29]">Plano del campus</span>
            <span className="text-[11px] text-[#4F6074]">Av. Collao 1202</span>
          </div>

          <div className="relative h-[196px] w-full overflow-hidden rounded-[10px] border border-[#D6E0EC] bg-[#EEF3F8]">
            <svg
              viewBox="0 0 360 196"
              className="absolute inset-0 size-full"
              aria-hidden="true"
            >
              {/* Área verde central */}
              <rect x="20" y="14" width="320" height="152" rx="14" fill="rgba(21,128,61,0.08)" />
              {/* Grilla */}
              {[1, 2, 3, 4, 5].map((c) => (
                <line
                  key={`c-${c}`}
                  x1={c * 60}
                  y1={0}
                  x2={c * 60}
                  y2={170}
                  stroke="rgba(214,224,236,0.6)"
                  strokeWidth="1"
                />
              ))}
              {[1, 2, 3].map((r) => (
                <line
                  key={`r-${r}`}
                  x1={0}
                  y1={r * 49}
                  x2={360}
                  y2={r * 49}
                  stroke="rgba(214,224,236,0.6)"
                  strokeWidth="1"
                />
              ))}
              {/* Edificios */}
              <rect x="50" y="29" width="80" height="44" rx="6" fill="rgba(0,45,84,0.09)" />
              <rect x="220" y="24" width="86" height="42" rx="6" fill="rgba(0,45,84,0.09)" />
              <rect x="140" y="74" width="76" height="46" rx="6" fill="rgba(0,45,84,0.09)" />
              <rect x="234" y="119" width="80" height="40" rx="6" fill="rgba(0,45,84,0.09)" />
              {/* Ciclovías internas */}
              <line
                x1="50"
                y1="52"
                x2="302"
                y2="47"
                stroke="rgba(0,45,84,0.35)"
                strokeWidth="2"
                strokeDasharray="6 5"
              />
              <line
                x1="176"
                y1="27"
                x2="176"
                y2="170"
                stroke="rgba(0,45,84,0.35)"
                strokeWidth="2"
                strokeDasharray="6 5"
              />
              <line
                x1="58"
                y1="141"
                x2="302"
                y2="137"
                stroke="rgba(0,45,84,0.35)"
                strokeWidth="2"
                strokeDasharray="6 5"
              />
              {/* Av. Collao */}
              <rect x="0" y="170" width="360" height="26" fill="rgba(0,45,84,0.10)" />
              <line x1="0" y1="170" x2="360" y2="170" stroke="rgba(0,45,84,0.25)" strokeWidth="1.5" />
            </svg>

            {racks.map((item) => {
              const color = occupancyColorHex(item.occupancyRatio);
              const selected = inspectedRackId === item.rack.id;
              return (
                <button
                  key={item.rack.id}
                  type="button"
                  onClick={() => setInspectedRackId(item.rack.id)}
                  style={{
                    left: `${item.rack.posX * 100}%`,
                    top: `${item.rack.posY * 100}%`,
                  }}
                  className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition-transform hover:scale-105"
                >
                  <span
                    style={{ backgroundColor: color }}
                    className={`flex items-center justify-center rounded-full border-2 border-white font-bold text-white shadow-sm ${
                      selected ? "size-9 text-xs" : "size-8 text-xs"
                    }`}
                  >
                    {item.availableCount}
                  </span>
                  <span className="mt-0.5 rounded border border-[#D6E0EC] bg-white px-1.5 py-0.5 text-[9px] font-bold text-[#0F1B29] shadow-xs">
                    {item.rack.codigo}
                  </span>
                </button>
              );
            })}
          </div>
        </UbbSectionCard>

        {/* Filtros */}
        <div className="flex gap-2 overflow-x-auto pb-0.5 no-scrollbar">
          {FILTERS.map((f) => {
            const active = selectedFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedFilter(f.id)}
                className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#002D54] bg-[#EAF4FD] font-semibold text-[#002D54]"
                    : "border-[#D6E0EC] bg-white text-[#4F6074]"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Tarjetas de bicicleteros */}
        {filteredRacks.map((item) => {
          const r = item.rack;
          const meta = [
            r.horario,
            r.tieneTecho ? "Techo" : null,
            r.tieneCamaras ? "Cámaras" : null,
            r.tieneGuardia ? "Guardia" : null,
          ]
            .filter(Boolean)
            .join(" · ");
          const barColor = occupancyColorHex(item.occupancyRatio);

          return (
            <UbbSectionCard
              key={r.id}
              onClick={() => setInspectedRackId(r.id)}
              className="space-y-2 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-[#0F1B29]">{r.nombre}</div>
                  <div className="truncate text-xs text-[#4F6074]">{r.zona}</div>
                </div>
                <UbbStatusTag
                  text={`${item.availableCount}/${r.capacidadTotal} libres`}
                  tone={tagTone(item.occupancyRatio)}
                />
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAF0F7]">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.max(4, Math.round(item.occupancyRatio * 100))}%`,
                    backgroundColor: barColor,
                  }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#4F6074]">
                <span className="truncate">{meta}</span>
                <span className="shrink-0 font-mono">
                  #{r.spotStartNumber}–{r.spotStartNumber + r.capacidadTotal - 1}
                </span>
              </div>
            </UbbSectionCard>
          );
        })}
      </div>

      {/* Bottom Sheet de puestos */}
      {inspectedRack && (
        <div
          className="absolute inset-0 z-30 flex items-end bg-[#001D38]/50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInspectedRackId(null);
          }}
        >
          <div className="max-h-[80%] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl phone-scroll">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#D6E0EC]" />
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-[#0F1B29]">{inspectedRack.rack.nombre}</h3>
                <p className="text-xs text-[#4F6074]">
                  {inspectedRack.rack.zona} · {inspectedRack.rack.horario}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectedRackId(null)}
                className="rounded-full p-1 text-[#4F6074] hover:bg-[#F4F7FA]"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-3 flex items-center gap-4 border-t border-[#D6E0EC] pt-3 text-[11px] text-[#4F6074]">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-xs bg-[#15803D]" /> Libre
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-xs bg-[#B91C1C]" /> Ocupado
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-xs bg-[#002D54]" /> Tu puesto
              </span>
            </div>

            <div className="mt-3 grid grid-cols-6 gap-2">
              {inspectedRack.spots.map((spot) => {
                const detail = inspectedRack.occupiedSpots[spot];
                const isMine = detail?.record.userId === currentUserId;
                const isOccupied = Boolean(detail);
                const cls = isMine
                  ? "bg-[#002D54] text-white border-[#002D54]"
                  : isOccupied
                  ? "bg-[#FDF0F0] text-[#B91C1C] border-[#B91C1C]/35"
                  : "bg-[#ECF8F0] text-[#15803D] border-[#15803D]/35 hover:bg-[#DCFCE7]";
                return (
                  <button
                    key={spot}
                    type="button"
                    onClick={() => {
                      setInspectedRackId(null);
                      onSelectSpotToScan(`UBB-BICI-Estacionamiento:${spot}`);
                    }}
                    className={`flex h-10 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${cls}`}
                  >
                    {spot}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 border-t border-[#D6E0EC] pt-3">
              <button
                type="button"
                disabled={Boolean(activeGuardAlert)}
                onClick={() => {
                  const id = inspectedRack.rack.id;
                  setInspectedRackId(null);
                  setCallGuardRackId(id);
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] border border-[#B91C1C]/60 bg-[#FDF0F0] py-2.5 text-xs font-semibold text-[#B91C1C] disabled:opacity-50"
              >
                <BellRing className="size-4" />
                <span>
                  {activeGuardAlert
                    ? "Ya tienes un llamado activo"
                    : "Llamar guardia a este bicicletero"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {callGuardRackId !== null && (
        <CallGuardDialog
          racks={racks}
          guards={guards}
          initialRackId={callGuardRackId}
          initialSpotNumber={null}
          onClose={() => setCallGuardRackId(null)}
          onSubmit={(rackId, spot, reason, note, onErr) =>
            onCallGuard(rackId, spot, reason, note, () => setCallGuardRackId(null), onErr)
          }
        />
      )}
    </div>
  );
}

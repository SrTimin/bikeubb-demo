import { useState } from "react";
import { Bike, Pencil, Plus, Trash2, Zap } from "lucide-react";
import type { Vehicle, VehicleType } from "@/types/models";
import { vehicleDisplayName, vehicleTypeLabel } from "@/utils/formatters";
import {
  PhoneModal,
  UbbSectionCard,
  UbbStatusTag,
  UbbTopBar,
  VehicleColorDot,
} from "@/components/UbbUi";

export function VehiclesScreen({
  vehicles,
  onSaveVehicle,
  onSetPrimary,
  onDeleteVehicle,
}: {
  vehicles: Vehicle[];
  onSaveVehicle: (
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
  ) => void;
  onSetPrimary: (id: number) => void;
  onDeleteVehicle: (v: Vehicle) => void;
}) {
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState<Vehicle | null>(null);

  const [tipo, setTipo] = useState<VehicleType>("BICICLETA");
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [color, setColor] = useState("");
  const [serie, setSerie] = useState("");
  const [notas, setNotas] = useState("");
  const [esPrincipal, setEsPrincipal] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const openForm = (v: Vehicle | null) => {
    setEditing(v);
    setTipo(v?.tipo ?? "BICICLETA");
    setMarca(v?.marca ?? "");
    setModelo(v?.modelo ?? "");
    setColor(v?.color ?? "");
    setSerie(v?.numeroSerie ?? "");
    setNotas(v?.notas ?? "");
    setEsPrincipal(v?.esPrincipal ?? false);
    setErr(null);
    setShowForm(true);
  };

  return (
    <div className="relative flex h-full flex-col bg-[#F4F7FA]">
      <UbbTopBar title="Mis vehículos" />

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 pb-20 phone-scroll">
        {vehicles.length === 0 ? (
          <UbbSectionCard className="flex flex-col items-center p-6 text-center">
            <Bike className="size-8 text-[#4F6074]" />
            <div className="mt-2 text-sm font-semibold text-[#0F1B29]">
              Sin vehículos registrados
            </div>
            <p className="mt-1 text-xs text-[#4F6074]">
              Usa el botón + para registrar tu bicicleta o scooter.
            </p>
          </UbbSectionCard>
        ) : (
          vehicles.map((v) => (
            <UbbSectionCard key={v.id}>
              <div className="space-y-1.5 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    {v.tipo === "SCOOTER" ? (
                      <Zap className="size-4 shrink-0 text-[#002D54]" />
                    ) : (
                      <Bike className="size-4 shrink-0 text-[#002D54]" />
                    )}
                    <span className="truncate text-sm font-semibold text-[#0F1B29]">
                      {vehicleDisplayName(v)}
                    </span>
                  </div>
                  {v.esPrincipal && <UbbStatusTag text="Principal" tone="navy" />}
                </div>

                <div className="flex items-center gap-1.5 text-xs text-[#4F6074]">
                  <VehicleColorDot colorName={v.color} />
                  <span>
                    {vehicleTypeLabel(v.tipo)} · {v.color}
                  </span>
                </div>

                {v.numeroSerie && (
                  <div className="font-mono text-[11px] text-[#4F6074]">
                    Serie: {v.numeroSerie}
                  </div>
                )}
                {v.notas && <p className="text-xs text-[#4F6074]">{v.notas}</p>}
              </div>

              <div className="flex items-center justify-between border-t border-[#D6E0EC] px-2.5 py-1.5">
                {!v.esPrincipal ? (
                  <button
                    type="button"
                    onClick={() => onSetPrimary(v.id)}
                    className="rounded-lg px-2 py-1 text-xs font-semibold text-[#002D54] hover:bg-[#EAF4FD]"
                  >
                    Definir como principal
                  </button>
                ) : (
                  <span />
                )}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openForm(v)}
                    aria-label="Editar"
                    className="rounded-lg p-1.5 text-[#4F6074] hover:bg-[#F4F7FA] hover:text-[#002D54]"
                  >
                    <Pencil className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(v)}
                    aria-label="Eliminar"
                    className="rounded-lg p-1.5 text-[#B91C1C] hover:bg-[#FDF0F0]"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            </UbbSectionCard>
          ))
        )}
      </div>

      {/* FAB */}
      <button
        type="button"
        onClick={() => openForm(null)}
        aria-label="Agregar vehículo"
        className="absolute right-4 bottom-4 flex size-12 items-center justify-center rounded-2xl bg-[#002D54] text-white shadow-lg transition-transform hover:bg-[#001D38] active:scale-95"
      >
        <Plus className="size-5" />
      </button>

      {showForm && (
        <PhoneModal onClose={() => setShowForm(false)}>
          <h3 className="text-base font-bold text-[#0F1B29]">
            {editing ? "Editar vehículo" : "Nuevo vehículo"}
          </h3>
          <div className="mt-3 space-y-2.5 text-xs">
            <div className="flex gap-2">
              {(["BICICLETA", "SCOOTER"] as VehicleType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTipo(t)}
                  className={`rounded-lg border px-3 py-1.5 font-semibold ${
                    tipo === t
                      ? "border-[#002D54] bg-[#EAF4FD] text-[#002D54]"
                      : "border-[#D6E0EC] text-[#4F6074]"
                  }`}
                >
                  {vehicleTypeLabel(t)}
                </button>
              ))}
            </div>
            <input
              placeholder="Marca *"
              value={marca}
              onChange={(e) => {
                setMarca(e.target.value);
                setErr(null);
              }}
              className="w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-[#0F1B29]"
            />
            <input
              placeholder="Modelo *"
              value={modelo}
              onChange={(e) => {
                setModelo(e.target.value);
                setErr(null);
              }}
              className="w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-[#0F1B29]"
            />
            <input
              placeholder="Color *"
              value={color}
              onChange={(e) => {
                setColor(e.target.value);
                setErr(null);
              }}
              className="w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-[#0F1B29]"
            />
            <input
              placeholder="N° de serie / marco"
              value={serie}
              onChange={(e) => setSerie(e.target.value)}
              className="w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-[#0F1B29]"
            />
            <input
              placeholder="Señas particulares / candado"
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              className="w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-[#0F1B29]"
            />
            <label className="flex cursor-pointer items-center gap-2 text-[#0F1B29]">
              <input
                type="checkbox"
                checked={esPrincipal}
                onChange={(e) => setEsPrincipal(e.target.checked)}
                className="accent-[#002D54]"
              />
              <span>Usar como vehículo principal</span>
            </label>
            {err && <p className="font-medium text-[#B91C1C]">{err}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg px-3 py-2 font-semibold text-[#4F6074]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() =>
                  onSaveVehicle(
                    {
                      id: editing?.id,
                      tipo,
                      marca,
                      modelo,
                      color,
                      numeroSerie: serie,
                      notas,
                      esPrincipal,
                    },
                    () => setShowForm(false),
                    setErr
                  )
                }
                className="rounded-lg bg-[#002D54] px-4 py-2 font-semibold text-white"
              >
                Guardar
              </button>
            </div>
          </div>
        </PhoneModal>
      )}

      {deleting && (
        <PhoneModal onClose={() => setDeleting(null)}>
          <h3 className="text-base font-bold text-[#0F1B29]">Eliminar vehículo</h3>
          <p className="mt-2 text-xs text-[#4F6074]">
            ¿Deseas eliminar {vehicleDisplayName(deleting)} de tu cuenta?
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleting(null)}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-[#4F6074]"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                const target = deleting;
                setDeleting(null);
                onDeleteVehicle(target);
              }}
              className="rounded-lg bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white"
            >
              Eliminar
            </button>
          </div>
        </PhoneModal>
      )}
    </div>
  );
}

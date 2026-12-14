import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { AlertTriangle, Bike, Camera, QrCode, Zap } from "lucide-react";
import type { QrActionResult, RackAvailability, Vehicle } from "@/types/models";
import { formatTimeOnly, vehicleDisplayName } from "@/utils/formatters";
import { PhoneModal, UbbSectionCard, UbbSectionLabel, UbbTopBar } from "@/components/UbbUi";

export function QrScannerScreen({
  racks,
  vehicles,
  pendingQrResult,
  onScanCode,
  onDismissResult,
  onConfirmCheckIn,
  onConfirmCheckOut,
  onGoToVehicles,
}: {
  racks: RackAvailability[];
  vehicles: Vehicle[];
  pendingQrResult: QrActionResult | null;
  onScanCode: (raw: string) => void;
  onDismissResult: () => void;
  onConfirmCheckIn: (vehicleId: number, rackId: number, spotNumber: number, qrCode: string) => void;
  onConfirmCheckOut: (recordId: number) => void;
  onGoToVehicles: () => void;
}) {
  const [selectedRackIdx, setSelectedRackIdx] = useState(0);
  const selectedRack = racks[selectedRackIdx] ?? racks[0];

  const suggestedSpot = useMemo(() => {
    if (!selectedRack) return 1;
    const free = selectedRack.spots.find((s) => !selectedRack.occupiedSpots[s]);
    return free ?? selectedRack.rack.spotStartNumber;
  }, [selectedRack]);

  const [manualCode, setManualCode] = useState(`UBB-BICI-Estacionamiento:${suggestedSpot}`);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [showCameraSim, setShowCameraSim] = useState(false);

  useEffect(() => {
    setManualCode(`UBB-BICI-Estacionamiento:${suggestedSpot}`);
  }, [suggestedSpot]);

  useEffect(() => {
    let active = true;
    if (!manualCode.trim()) {
      setQrDataUrl("");
      return;
    }
    QRCode.toDataURL(manualCode.trim(), { width: 220, margin: 1 })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [manualCode]);

  const defaultVehicleId =
    vehicles.find((v) => v.esPrincipal)?.id ?? vehicles[0]?.id ?? -1;
  const [chosenVehicleId, setChosenVehicleId] = useState<number>(defaultVehicleId);

  useEffect(() => {
    setChosenVehicleId(defaultVehicleId);
  }, [defaultVehicleId, pendingQrResult]);

  return (
    <div className="relative flex h-full flex-col bg-[#F4F7FA]">
      <UbbTopBar title="Control QR" />

      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 phone-scroll">
        <div className="space-y-2">
          <UbbSectionLabel text="Escaneo con cámara" />
          <UbbSectionCard className="space-y-3 p-4">
            <p className="text-xs text-[#4F6074]">
              Apunta la cámara al código QR ubicado en el puesto del bicicletero UBB.
            </p>
            <button
              type="button"
              onClick={() => setShowCameraSim(true)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#002D54] py-2.5 text-xs font-semibold text-white hover:bg-[#001D38]"
            >
              <Camera className="size-4" />
              <span>Abrir escáner</span>
            </button>
          </UbbSectionCard>
        </div>

        <div className="space-y-2">
          <UbbSectionLabel text="Ingreso manual / Prueba sin cámara" />
          <UbbSectionCard className="space-y-3 p-4">
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {racks.map((item, idx) => (
                <button
                  key={item.rack.id}
                  type="button"
                  onClick={() => setSelectedRackIdx(idx)}
                  className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                    selectedRackIdx === idx
                      ? "border-[#002D54] bg-[#EAF4FD] font-semibold text-[#002D54]"
                      : "border-[#D6E0EC] bg-white text-[#4F6074]"
                  }`}
                >
                  {item.rack.codigo} ({item.availableCount})
                </button>
              ))}
            </div>

            <div>
              <label className="text-[11px] font-medium text-[#4F6074]">Código del puesto</label>
              <input
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                className="mt-1 w-full rounded-[10px] border border-[#D6E0EC] px-3 py-2 text-sm text-[#0F1B29] focus:border-[#002D54] focus:outline-none"
              />
            </div>

            {qrDataUrl && (
              <div className="flex justify-center">
                <div className="flex flex-col items-center rounded-[10px] border border-[#D6E0EC] bg-white p-3">
                  <img src={qrDataUrl} alt="Código QR generado" className="size-36" />
                  <span className="mt-1 font-mono text-[10px] text-[#111827]">{manualCode}</span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => onScanCode(manualCode)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] border border-[#002D54] bg-white py-2.5 text-xs font-semibold text-[#002D54] hover:bg-[#EAF4FD]"
            >
              <QrCode className="size-4" />
              <span>Validar código</span>
            </button>
          </UbbSectionCard>
        </div>
      </div>

      {/* Simulador visual de cámara QR */}
      {showCameraSim && (
        <PhoneModal onClose={() => setShowCameraSim(false)}>
          <h3 className="text-center text-sm font-bold text-[#0F1B29]">
            Escáner QR (Simulador Web)
          </h3>
          <p className="mt-1 text-center text-[11px] text-[#4F6074]">
            En la app Android nativa utiliza la cámara con ZXing QR. En esta réplica web puedes simular la lectura instantánea.
          </p>
          <div className="relative mx-auto mt-3 flex size-52 items-center justify-center overflow-hidden rounded-xl bg-[#0B1520]">
            {qrDataUrl && <img src={qrDataUrl} alt="" className="size-36 opacity-85" />}
            <div className="pointer-events-none absolute inset-4 rounded-lg border-2 border-[#3898EC]" />
            <div className="animate-scanline pointer-events-none absolute top-4 right-5 left-5 h-0.5 bg-[#3898EC] shadow-[0_0_8px_#3898EC]" />
          </div>
          <p className="mt-2 text-center font-mono text-[11px] text-[#002D54]">{manualCode}</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => setShowCameraSim(false)}
              className="flex-1 rounded-lg border border-[#D6E0EC] py-2 text-xs font-semibold text-[#4F6074]"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                setShowCameraSim(false);
                onScanCode(manualCode);
              }}
              className="flex-1 rounded-lg bg-[#002D54] py-2 text-xs font-semibold text-white"
            >
              Simular lectura
            </button>
          </div>
        </PhoneModal>
      )}

      {/* Resultados QR */}
      {pendingQrResult?.type === "READY_TO_PARK" && (
        <PhoneModal onClose={onDismissResult}>
          <h3 className="text-base font-bold text-[#0F1B29]">Confirmar ingreso</h3>
          <p className="mt-1 text-xs font-semibold text-[#002D54]">
            {pendingQrResult.rack.nombre} · Puesto #{pendingQrResult.spotNumber}
          </p>
          <p className="mt-2.5 text-[11px] font-medium text-[#4F6074]">Vehículo a estacionar:</p>
          <div className="mt-1.5 space-y-1.5">
            {vehicles.map((v) => (
              <label
                key={v.id}
                className={`flex cursor-pointer items-center gap-2.5 rounded-lg border p-2.5 ${
                  chosenVehicleId === v.id
                    ? "border-[#002D54] bg-[#EAF4FD]"
                    : "border-[#D6E0EC] bg-white"
                }`}
              >
                <input
                  type="radio"
                  checked={chosenVehicleId === v.id}
                  onChange={() => setChosenVehicleId(v.id)}
                  className="accent-[#002D54]"
                />
                {v.tipo === "SCOOTER" ? (
                  <Zap className="size-4 text-[#002D54]" />
                ) : (
                  <Bike className="size-4 text-[#002D54]" />
                )}
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-[#0F1B29]">
                    {vehicleDisplayName(v)}
                  </div>
                  <div className="text-[11px] text-[#4F6074]">{v.color}</div>
                </div>
              </label>
            ))}
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={onDismissResult}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-[#4F6074]"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={chosenVehicleId < 0}
              onClick={() =>
                onConfirmCheckIn(
                  chosenVehicleId,
                  pendingQrResult.rack.id,
                  pendingQrResult.spotNumber,
                  pendingQrResult.qrCode
                )
              }
              className="rounded-lg bg-[#002D54] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              Registrar ingreso
            </button>
          </div>
        </PhoneModal>
      )}

      {pendingQrResult?.type === "ALREADY_PARKED" && (
        <PhoneModal onClose={onDismissResult}>
          <h3 className="text-base font-bold text-[#0F1B29]">Registro activo encontrado</h3>
          <p className="mt-2 text-xs leading-relaxed text-[#4F6074]">
            Tu {vehicleDisplayName(pendingQrResult.activeRecord.vehicle)} figura estacionado en{" "}
            {pendingQrResult.activeRecord.rack?.nombre ?? "Campus UBB"} (Puesto #
            {pendingQrResult.activeRecord.record.spotNumber}). ¿Deseas registrar la salida?
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={onDismissResult}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-[#4F6074]"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => onConfirmCheckOut(pendingQrResult.activeRecord.record.id)}
              className="rounded-lg bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white"
            >
              Registrar salida
            </button>
          </div>
        </PhoneModal>
      )}

      {pendingQrResult?.type === "SPOT_OCCUPIED" && (
        <PhoneModal onClose={onDismissResult}>
          <div className="flex items-center gap-2 text-[#B45309]">
            <AlertTriangle className="size-5" />
            <h3 className="text-base font-bold text-[#0F1B29]">Puesto ocupado</h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#4F6074]">
            El puesto #{pendingQrResult.spotNumber} ({pendingQrResult.rack.nombre}) está ocupado
            desde las {formatTimeOnly(pendingQrResult.occupiedSinceMillis)} hrs.
          </p>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={onDismissResult}
              className="rounded-lg bg-[#002D54] px-4 py-2 text-xs font-semibold text-white"
            >
              Entendido
            </button>
          </div>
        </PhoneModal>
      )}

      {pendingQrResult?.type === "NO_VEHICLES" && (
        <PhoneModal onClose={onDismissResult}>
          <h3 className="text-base font-bold text-[#0F1B29]">Sin vehículo registrado</h3>
          <p className="mt-2 text-xs text-[#4F6074]">
            Debes registrar al menos una bicicleta o scooter antes de estacionar.
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={onDismissResult}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-[#4F6074]"
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={() => {
                onDismissResult();
                onGoToVehicles();
              }}
              className="rounded-lg bg-[#002D54] px-4 py-2 text-xs font-semibold text-white"
            >
              Ir a Mis vehículos
            </button>
          </div>
        </PhoneModal>
      )}

      {pendingQrResult?.type === "INVALID_QR" && (
        <PhoneModal onClose={onDismissResult}>
          <div className="flex items-center gap-2 text-[#B91C1C]">
            <AlertTriangle className="size-5" />
            <h3 className="text-base font-bold text-[#0F1B29]">Código no válido</h3>
          </div>
          <p className="mt-2 text-xs text-[#4F6074]">
            Código leído: &quot;{pendingQrResult.rawContent}&quot; — {pendingQrResult.reason}
          </p>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={onDismissResult}
              className="rounded-lg bg-[#002D54] px-4 py-2 text-xs font-semibold text-white"
            >
              Aceptar
            </button>
          </div>
        </PhoneModal>
      )}
    </div>
  );
}

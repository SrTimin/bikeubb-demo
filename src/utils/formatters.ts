import type { BikeRack, User, Vehicle } from "@/types/models";

export function vehicleDisplayName(vehicle?: Vehicle | null): string {
  if (!vehicle) return "Vehículo";
  return `${vehicle.marca} ${vehicle.modelo}`;
}

export function vehicleTypeLabel(tipo?: Vehicle["tipo"]): string {
  return tipo === "SCOOTER" ? "Scooter eléctrico" : "Bicicleta";
}

export function resolveVehicleColorSwatch(colorName: string): string {
  const c = colorName.toLowerCase();
  if (c.includes("azul")) return "#1D4ED8";
  if (c.includes("celeste")) return "#3898EC";
  if (c.includes("rojo") || c.includes("carmes")) return "#DC2626";
  if (c.includes("verde")) return "#15803D";
  if (c.includes("amarill") || c.includes("dorad")) return "#EAB308";
  if (c.includes("naranj")) return "#EA580C";
  if (c.includes("negro") || c.includes("mate")) return "#1F2937";
  if (c.includes("blanco")) return "#E5E7EB";
  if (c.includes("gris") || c.includes("plata") || c.includes("grafito")) return "#64748B";
  if (c.includes("morad") || c.includes("violet")) return "#7C3AED";
  return "#155694";
}

export function formatTimeOnly(millis: number): string {
  const d = new Date(millis);
  return d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", hour12: false });
}

export function formatDateTime(millis: number): string {
  const d = new Date(millis);
  const date = d.toLocaleDateString("es-CL", { day: "2-digit", month: "short" });
  const time = formatTimeOnly(millis);
  return `${date} · ${time}`;
}

export function formatStopwatch(millis: number): string {
  const safe = Math.max(0, Math.floor(millis / 1000));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, "0")).join(":");
}

export function formatDurationShort(millis: number): string {
  const totalMins = Math.max(1, Math.floor(millis / 60_000));
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function formatTotalHours(totalMinutes: number): string {
  const safe = Math.max(0, Math.floor(totalMinutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hrs === 0) return `${mins}m`;
  return `${hrs}h ${mins}m`;
}

export function calculateCampusDistanceMeters(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = (x2 - x1) * 420;
  const dy = (y2 - y1) * 300;
  return Math.max(15, Math.round(Math.hypot(dx, dy)));
}

export function findNearestGuard(
  guards: User[],
  rack: BikeRack
): { guard: User; distanceMeters: number } | null {
  if (guards.length === 0) return null;
  let best = {
    guard: guards[0],
    distanceMeters: calculateCampusDistanceMeters(
      guards[0].posX,
      guards[0].posY,
      rack.posX,
      rack.posY
    ),
  };
  for (let i = 1; i < guards.length; i++) {
    const d = calculateCampusDistanceMeters(guards[i].posX, guards[i].posY, rack.posX, rack.posY);
    if (d < best.distanceMeters) {
      best = { guard: guards[i], distanceMeters: d };
    }
  }
  return best;
}

export function occupancyColorHex(ratio: number): string {
  if (ratio >= 0.85) return "#B91C1C";
  if (ratio >= 0.55) return "#B45309";
  return "#15803D";
}

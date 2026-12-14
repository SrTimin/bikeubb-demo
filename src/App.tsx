import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  BellRing,
  Bike,
  Github,
  GraduationCap,
  History,
  Home,
  LogIn,
  Map as MapIcon,
  QrCode,
  RotateCcw,
  Shield,
  ShieldCheck,
  Smartphone,
  Wifi,
} from "lucide-react";
import { useBikeUbbStore } from "@/store/useBikeUbbStore";
import { triggerWebAlarmPulse } from "@/utils/alarmAudio";
import { UbbCurvedBottomBar, type BottomNavItem } from "@/components/UbbUi";
import { GuardIncomingAlarmDialog } from "@/components/GuardAlertComponents";
import { LoginScreen } from "@/screens/LoginScreen";
import { StudentHomeScreen } from "@/screens/StudentHomeScreen";
import { CampusRacksScreen } from "@/screens/CampusRacksScreen";
import { QrScannerScreen } from "@/screens/QrScannerScreen";
import { VehiclesScreen } from "@/screens/VehiclesScreen";
import { HistoryScreen } from "@/screens/HistoryScreen";
import {
  GuardDashboardScreen,
  GuardIncidentsScreen,
  GuardVerifyScreen,
} from "@/screens/GuardScreens";

type StudentTab = "HOME" | "CAMPUS" | "QR" | "VEHICLES" | "HISTORY";
type GuardTab = "CONTROL" | "VERIFY" | "INCIDENTS";

const PORTFOLIO_URL = "https://portfolio-matias-bravo.vercel.app";
const REPO_URL = "https://github.com/SrTimin/UBB_BICICLETAS";

const STUDENT_LEFT: BottomNavItem<StudentTab>[] = [
  { tab: "HOME", label: "Inicio", icon: Home },
  { tab: "CAMPUS", label: "Campus", icon: MapIcon },
];
const STUDENT_CENTER: BottomNavItem<StudentTab> = {
  tab: "QR",
  label: "Escanear QR",
  icon: QrCode,
};
const STUDENT_RIGHT: BottomNavItem<StudentTab>[] = [
  { tab: "VEHICLES", label: "Vehículos", icon: Bike },
  { tab: "HISTORY", label: "Historial", icon: History },
];

const GUARD_LEFT: BottomNavItem<GuardTab>[] = [
  { tab: "CONTROL", label: "Control", icon: Shield },
];
const GUARD_CENTER: BottomNavItem<GuardTab> = {
  tab: "VERIFY",
  label: "Verificar QR",
  icon: ShieldCheck,
};
const GUARD_RIGHT: BottomNavItem<GuardTab>[] = [
  { tab: "INCIDENTS", label: "Incidencias", icon: AlertTriangle },
];

export function App() {
  const store = useBikeUbbStore();
  const [studentTab, setStudentTab] = useState<StudentTab>("HOME");
  const [guardTab, setGuardTab] = useState<GuardTab>("CONTROL");
  const [incidentPrefill, setIncidentPrefill] = useState<{
    rackId: number;
    spotNumber: number | null;
    recordId: number | null;
  } | null>(null);
  const [mutedAlertIds, setMutedAlertIds] = useState<Set<number>>(() => new Set());
  const [dismissedDialogIds, setDismissedDialogIds] = useState<Set<number>>(() => new Set());

  const currentUser = store.currentUser;
  const isGuard = currentUser?.role === "GUARD";

  const pendingAlarmForGuard = useMemo(
    () =>
      isGuard
        ? store.guardActiveAlerts.find((d) => d.alert.status === "PENDING") ?? null
        : null,
    [isGuard, store.guardActiveAlerts]
  );

  // Alarma sonora + vibración mientras haya una alarma pendiente asignada al guardia activo
  useEffect(() => {
    const alertId = pendingAlarmForGuard?.alert.id;
    if (!alertId || mutedAlertIds.has(alertId)) return;
    triggerWebAlarmPulse();
    const interval = window.setInterval(() => {
      triggerWebAlarmPulse();
    }, 2400);
    return () => window.clearInterval(interval);
  }, [pendingAlarmForGuard?.alert.id, mutedAlertIds]);

  const totalAvailable = useMemo(
    () => store.rackAvailabilities.reduce((acc, r) => acc + r.availableCount, 0),
    [store.rackAvailabilities]
  );
  const totalCapacity = useMemo(
    () => store.rackAvailabilities.reduce((acc, r) => acc + r.rack.capacidadTotal, 0),
    [store.rackAvailabilities]
  );
  const activeAlertsCount = useMemo(
    () =>
      store.allGuardAlerts.filter(
        (d) => d.alert.status === "PENDING" || d.alert.status === "EN_ROUTE"
      ).length,
    [store.allGuardAlerts]
  );

  const phoneContent = (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#F4F7FA]">
      {/* Android Status Bar (visible en escritorio dentro del marco del teléfono) */}
      <div className="hidden h-7 shrink-0 items-center justify-between bg-[#002D54] px-5 text-[11px] font-semibold text-white/95 lg:flex">
        <span>12:40</span>
        <div className="flex items-center gap-2">
          <span className="text-[10px]">5G</span>
          <Wifi className="size-3.5" />
          <span className="rounded-xs border border-white/70 px-1 text-[9px] leading-tight">
            100%
          </span>
        </div>
      </div>

      {/* Screen Viewport */}
      <div className="relative flex-1 overflow-hidden">
        {!currentUser ? (
          <LoginScreen
            onLoginDemoRole={(role) => {
              store.loginAsDemoRole(role);
              if (role === "STUDENT") setStudentTab("HOME");
              else setGuardTab("CONTROL");
            }}
            onLoginEmail={store.loginByEmail}
            onRegisterStudent={store.registerStudent}
          />
        ) : isGuard ? (
          <>
            {guardTab === "CONTROL" && (
              <GuardDashboardScreen
                guardUser={currentUser}
                allGuards={store.allGuards}
                allGuardAlerts={store.allGuardAlerts}
                assignedAlerts={store.guardActiveAlerts}
                mutedAlertIds={mutedAlertIds}
                activeRecords={store.activeRecordDetails}
                racks={store.rackAvailabilities}
                incidents={store.allIncidents}
                onSwitchGuard={store.switchGuardProfile}
                onAcknowledgeAlert={(id) => {
                  setMutedAlertIds((prev) => new Set(prev).add(id));
                  setDismissedDialogIds((prev) => new Set(prev).add(id));
                  store.acknowledgeGuardAlert(id);
                }}
                onSilenceAlert={(id) => {
                  setMutedAlertIds((prev) => new Set(prev).add(id));
                  setDismissedDialogIds((prev) => new Set(prev).add(id));
                }}
                onResolveAlert={store.resolveGuardAlert}
                onSwitchToStudent={() => {
                  store.loginAsDemoRole("STUDENT");
                  setStudentTab("HOME");
                }}
                onReleaseByGuard={(recId, note) => store.checkOutRecord(recId, true, note)}
                onQuickReportIncident={(rackId, spotNumber, recordId) => {
                  setIncidentPrefill({ rackId, spotNumber, recordId });
                  setGuardTab("INCIDENTS");
                }}
                onLogout={store.logout}
              />
            )}
            {guardTab === "VERIFY" && (
              <GuardVerifyScreen
                activeRecords={store.activeRecordDetails}
                verifyResult={store.guardVerifyResult}
                onVerifyQr={store.verifyQrAsGuard}
                onClearResult={() => store.setGuardVerifyResult(null)}
                onReleaseByGuard={(recId, note) => store.checkOutRecord(recId, true, note)}
              />
            )}
            {guardTab === "INCIDENTS" && (
              <GuardIncidentsScreen
                incidents={store.allIncidents}
                racks={store.rackAvailabilities}
                prefill={incidentPrefill}
                onClearPrefill={() => setIncidentPrefill(null)}
                onCreateIncident={store.createIncident}
                onToggleResolved={store.toggleIncidentResolved}
              />
            )}
          </>
        ) : (
          <>
            {studentTab === "HOME" && (
              <StudentHomeScreen
                user={currentUser}
                activeRecord={store.userActiveRecord}
                vehicles={store.userVehicles}
                racks={store.rackAvailabilities}
                guards={store.allGuards}
                activeGuardAlert={store.studentActiveGuardAlert}
                stats={store.userStats}
                onSwitchToGuard={() => {
                  store.loginAsDemoRole("GUARD");
                  setGuardTab("CONTROL");
                }}
                onOpenQrScanner={() => setStudentTab("QR")}
                onOpenVehicles={() => setStudentTab("VEHICLES")}
                onOpenCampusMap={() => setStudentTab("CAMPUS")}
                onCheckOut={(id) => store.checkOutRecord(id)}
                onCallGuard={store.callNearestGuard}
                onCancelGuardAlert={store.cancelGuardAlert}
                onResolveGuardAlert={store.resolveGuardAlert}
                onUpdateProfile={store.updateProfile}
                onLogout={store.logout}
              />
            )}
            {studentTab === "CAMPUS" && (
              <CampusRacksScreen
                currentUserId={currentUser.id}
                racks={store.rackAvailabilities}
                guards={store.allGuards}
                activeGuardAlert={store.studentActiveGuardAlert}
                onCallGuard={store.callNearestGuard}
                onSelectSpotToScan={(qr) => {
                  setStudentTab("QR");
                  store.handleStudentQrScan(qr);
                }}
              />
            )}
            {studentTab === "QR" && (
              <QrScannerScreen
                racks={store.rackAvailabilities}
                vehicles={store.userVehicles}
                pendingQrResult={store.pendingQrResult}
                onScanCode={store.handleStudentQrScan}
                onDismissResult={() => store.setPendingQrResult(null)}
                onConfirmCheckIn={(vehicleId, rackId, spot, qr) => {
                  store.confirmCheckIn(vehicleId, rackId, spot, qr);
                  setStudentTab("HOME");
                }}
                onConfirmCheckOut={(recId) => {
                  store.checkOutRecord(recId);
                  setStudentTab("HOME");
                }}
                onGoToVehicles={() => setStudentTab("VEHICLES")}
              />
            )}
            {studentTab === "VEHICLES" && (
              <VehiclesScreen
                vehicles={store.userVehicles}
                onSaveVehicle={store.saveVehicle}
                onSetPrimary={store.setPrimaryVehicle}
                onDeleteVehicle={store.deleteVehicle}
              />
            )}
            {studentTab === "HISTORY" && (
              <HistoryScreen
                records={store.userRecords}
                stats={store.userStats}
                onCheckOut={(recId) => store.checkOutRecord(recId)}
              />
            )}
          </>
        )}
      </div>

      {/* Bottom Bar */}
      {currentUser &&
        (isGuard ? (
          <UbbCurvedBottomBar
            leftItems={GUARD_LEFT}
            rightItems={GUARD_RIGHT}
            centerItem={GUARD_CENTER}
            selectedTab={guardTab}
            onSelect={setGuardTab}
          />
        ) : (
          <UbbCurvedBottomBar
            leftItems={STUDENT_LEFT}
            rightItems={STUDENT_RIGHT}
            centerItem={STUDENT_CENTER}
            selectedTab={studentTab}
            onSelect={setStudentTab}
          />
        ))}

      {/* Modal de alarma urgente entrante en Guardia */}
      {pendingAlarmForGuard && !dismissedDialogIds.has(pendingAlarmForGuard.alert.id) && (
        <GuardIncomingAlarmDialog
          detail={pendingAlarmForGuard}
          isMuted={mutedAlertIds.has(pendingAlarmForGuard.alert.id)}
          onAcknowledge={() => {
            const id = pendingAlarmForGuard.alert.id;
            setMutedAlertIds((prev) => new Set(prev).add(id));
            setDismissedDialogIds((prev) => new Set(prev).add(id));
            store.acknowledgeGuardAlert(id);
          }}
          onSilence={() => {
            const id = pendingAlarmForGuard.alert.id;
            setMutedAlertIds((prev) => new Set(prev).add(id));
            setDismissedDialogIds((prev) => new Set(prev).add(id));
          }}
        />
      )}

      {/* Snackbar interno */}
      {store.toastMessage && (
        <div className="pointer-events-none absolute right-3 bottom-22 left-3 z-50 flex justify-center">
          <div className="rounded-lg bg-[#1F2937] px-3.5 py-2.5 text-center text-xs font-medium text-white shadow-lg">
            {store.toastMessage}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="demo-grid-bg min-h-dvh">
      {/* Barra superior compacta visible solo en móvil (< lg) */}
      <div className="flex items-center justify-between gap-2 border-b border-[#D6E0EC] bg-white px-3 py-2 text-xs lg:hidden">
        <div className="flex items-center gap-1.5 font-semibold text-[#002D54]">
          <Smartphone className="size-3.5 text-[#3898EC]" />
          <span>Réplica Web BikeUBB</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              store.loginAsDemoRole(isGuard ? "STUDENT" : "GUARD");
              if (isGuard) setStudentTab("HOME");
              else setGuardTab("CONTROL");
            }}
            className="rounded-md bg-[#EAF4FD] px-2 py-1 font-semibold text-[#002D54]"
          >
            {isGuard ? "Ir a Estudiante" : "Ir a Guardia"}
          </button>
          <button
            type="button"
            onClick={store.resetDemoData}
            title="Restablecer maqueta"
            className="rounded-md border border-[#D6E0EC] p-1 text-[#4F6074]"
          >
            <RotateCcw className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Layout móvil full-height (< lg) */}
      <div className="h-[calc(100dvh-41px)] w-full lg:hidden">{phoneContent}</div>

      {/* Layout escritorio con marco Android realista + panel de guía interactiva (>= lg) */}
      <div className="mx-auto hidden min-h-dvh max-w-6xl items-center justify-center gap-10 px-6 py-5 lg:flex">
        {/* Marco Android */}
        <div className="relative shrink-0">
          <div className="rounded-[44px] border-[10px] border-[#111827] bg-[#111827] shadow-[0_32px_80px_-20px_rgba(0,45,84,0.38)] ring-1 ring-white/15">
            <div className="relative h-[min(760px,calc(100dvh-56px))] min-h-[620px] w-[376px] overflow-hidden rounded-[34px] bg-[#F4F7FA]">
              {phoneContent}
            </div>
          </div>
        </div>

        {/* Panel lateral de contexto y guía de la maqueta */}
        <aside className="w-full max-w-md space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#002D54]/15 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#002D54] shadow-2xs">
                <span className="size-2 rounded-full bg-[#3898EC]" />
                <span>App Android nativa desde cero</span>
              </div>
              <div className="inline-flex items-center rounded-full border border-[#D6E0EC] bg-white/80 px-2.5 py-1 text-[11px] font-medium text-[#4F6074]">
                Maqueta funcional · Tesis descartada
              </div>
            </div>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#002D54]">
              BikeUBB
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4F6074]">
              Réplica web interactiva de la app Android nativa creada desde cero en{" "}
              <strong>Kotlin, Jetpack Compose, Room y ZXing QR</strong>. Nació como una propuesta
              de tesis descartada y se mantiene como <strong>maqueta funcional</strong> (sin
              despliegue oficial en la{" "}
              <strong>Universidad del Bío-Bío · Campus Concepción</strong>), con datos simulados en{" "}
              <code className="font-mono text-xs">localStorage</code> para probar sus flujos sin
              instalar el APK.
            </p>
          </div>

          {/* Accesos directos de rol */}
          <div className="rounded-2xl border border-[#D6E0EC] bg-white p-4 shadow-xs">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#4F6074]">
              Explorar vistas / Cambiar rol
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  store.loginAsDemoRole("STUDENT");
                  setStudentTab("HOME");
                }}
                className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-colors ${
                  currentUser && !isGuard
                    ? "border-[#002D54] bg-[#EAF4FD] text-[#002D54]"
                    : "border-[#D6E0EC] bg-white text-[#4F6074] hover:border-[#002D54]/40"
                }`}
              >
                <GraduationCap className="size-4" />
                <span>Estudiante</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  store.loginAsDemoRole("GUARD");
                  setGuardTab("CONTROL");
                }}
                className={`relative flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-colors ${
                  isGuard
                    ? "border-[#002D54] bg-[#EAF4FD] text-[#002D54]"
                    : "border-[#D6E0EC] bg-white text-[#4F6074] hover:border-[#002D54]/40"
                }`}
              >
                {activeAlertsCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex size-2.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#B91C1C] opacity-75" />
                    <span className="relative inline-flex size-2.5 rounded-full bg-[#B91C1C]" />
                  </span>
                )}
                <Shield className="size-4" />
                <span>Guardia</span>
              </button>
              <button
                type="button"
                onClick={store.logout}
                className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-colors ${
                  !currentUser
                    ? "border-[#002D54] bg-[#EAF4FD] text-[#002D54]"
                    : "border-[#D6E0EC] bg-white text-[#4F6074] hover:border-[#002D54]/40"
                }`}
              >
                <LogIn className="size-4" />
                <span>Login UBB</span>
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[#D6E0EC] pt-3 text-xs">
              <span className="text-[#4F6074]">
                Cupos simulados: <strong className="text-[#002D54]">{totalAvailable}/{totalCapacity}</strong> · Alarmas:{" "}
                <strong className={activeAlertsCount > 0 ? "text-[#B91C1C]" : "text-[#0F1B29]"}>
                  {activeAlertsCount}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setMutedAlertIds(new Set());
                  setDismissedDialogIds(new Set());
                  store.resetDemoData();
                }}
                className="inline-flex items-center gap-1 font-semibold text-[#002D54] hover:underline"
              >
                <RotateCcw className="size-3.5" />
                <span>Restablecer</span>
              </button>
            </div>
          </div>

          {/* Flujo sugerido */}
          <div className="rounded-2xl border border-[#D6E0EC] bg-white p-4 shadow-xs">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#4F6074]">
              <BellRing className="size-3.5 text-[#B91C1C]" />
              <span>Flujos simulados para probar</span>
            </div>
            <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#4F6074]">
              <li>
                <strong className="text-[#0F1B29]">1. Ingreso por QR simulado:</strong> Pulsa el
                botón central de QR o elige un puesto libre desde <em>Campus</em> para probar el
                registro de entrada y el cronómetro.
              </li>
              <li>
                <strong className="text-[#0F1B29]">2. Aviso al guardia más cercano:</strong> En{" "}
                <em>Inicio</em> pulsa <strong>Llamar a un guardia</strong> y cambia de bicicletero
                para ver el cálculo simulado de distancia hacia Carlos, Patricia o Roberto.
              </li>
              <li>
                <strong className="text-[#0F1B29]">3. Respuesta en vista Guardia:</strong> Cambia
                a <strong>Guardia</strong> para probar la alerta sonora simulada, responder{" "}
                <em>Acudir ahora</em> y ver la actualización en la vista estudiante.
              </li>
            </ol>
          </div>

          {/* Enlaces externos */}
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#002D54] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#001D38]"
            >
              <Github className="size-3.5" />
              <span>Código Android en GitHub</span>
              <ArrowUpRight className="size-3.5" />
            </a>
            <a
              href={PORTFOLIO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D6E0EC] bg-white px-4 py-2 text-xs font-semibold text-[#0F1B29] transition-colors hover:border-[#002D54]/40"
            >
              <span>Volver al Portfolio</span>
              <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default App;

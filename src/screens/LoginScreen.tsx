import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { UserRole } from "@/types/models";
import { PhoneModal } from "@/components/UbbUi";

export function LoginScreen({
  onLoginDemoRole,
  onLoginEmail,
  onRegisterStudent,
}: {
  onLoginDemoRole: (role: UserRole) => void;
  onLoginEmail: (email: string, onError: (msg: string) => void) => void;
  onRegisterStudent: (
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
  ) => void;
}) {
  const [rutOrEmail, setRutOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [showRegister, setShowRegister] = useState(false);

  const [regNombre, setRegNombre] = useState("");
  const [regRut, setRegRut] = useState("");
  const [regCarrera, setRegCarrera] = useState("Ingeniería Civil en Informática");
  const [regIngreso, setRegIngreso] = useState("2025-1");
  const [regCampus, setRegCampus] = useState("Concepción");
  const [regCorreoInst, setRegCorreoInst] = useState("");
  const [regTel, setRegTel] = useState("+56 9 ");
  const [regCorreoPers, setRegCorreoPers] = useState("");
  const [regError, setRegError] = useState<string | null>(null);

  return (
    <div className="relative flex h-full flex-col overflow-y-auto bg-[#002D54] px-7 py-8 text-white phone-scroll">
      <div className="mt-6 flex flex-col items-center">
        <img
          src="/ic_ubb_shield.png"
          alt="Escudo Universidad del Bío-Bío"
          className="h-24 w-auto object-contain"
        />
        <p className="mt-3 text-center text-[14px] font-bold tracking-[0.12em] text-white">
          UNIVERSIDAD DEL BÍO-BÍO
        </p>
      </div>

      <div className="mt-14 space-y-4">
        <div className="flex h-11 items-center rounded-[3px] bg-white px-3">
          <input
            type="text"
            value={rutOrEmail}
            onChange={(e) => {
              setRutOrEmail(e.target.value);
              setLoginError(null);
            }}
            placeholder="RUT"
            className="w-full bg-transparent text-sm text-[#101828] placeholder:text-[#9EA6B2] focus:outline-none"
          />
        </div>

        <div className="flex h-11 items-center rounded-[3px] bg-white px-3">
          <input
            type={passwordVisible ? "text" : "password"}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setLoginError(null);
            }}
            placeholder="Contraseña Intranet"
            className="w-full bg-transparent text-sm text-[#101828] placeholder:text-[#9EA6B2] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setPasswordVisible((v) => !v)}
            className="ml-1 text-[#7B8794] hover:text-[#002D54]"
            aria-label="Mostrar contraseña"
          >
            {passwordVisible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>

        {loginError && (
          <p className="text-center text-xs text-[#FFB4AB]">{loginError}</p>
        )}
      </div>

      <div className="mt-9 flex flex-col items-center">
        <button
          type="button"
          onClick={() => {
            if (!rutOrEmail.trim()) {
              setLoginError("Ingresa tu RUT o correo institucional.");
            } else if (!password.trim()) {
              setLoginError("Ingresa tu contraseña.");
            } else {
              onLoginEmail(rutOrEmail, setLoginError);
            }
          }}
          className="h-11 w-48 rounded-lg bg-white text-sm font-bold tracking-wider text-[#002D54] transition-colors hover:bg-[#EAF4FD]"
        >
          INGRESAR
        </button>

        <button
          type="button"
          onClick={() => setShowRegister(true)}
          className="mt-5 text-xs font-medium text-white/80 hover:text-white"
        >
          Crear cuenta de estudiante
        </button>

        <div className="mt-3 flex items-center gap-2 text-xs">
          <span className="text-white/55">Demo:</span>
          <button
            type="button"
            onClick={() => onLoginDemoRole("STUDENT")}
            className="font-semibold text-[#3898EC] hover:underline"
          >
            Estudiante
          </button>
          <span className="text-white/40">·</span>
          <button
            type="button"
            onClick={() => onLoginDemoRole("GUARD")}
            className="font-semibold text-[#3898EC] hover:underline"
          >
            Guardia
          </button>
        </div>
      </div>

      <div className="mt-auto flex justify-center pt-10">
        <img
          src="/ic_bikeubb_logo_white.png"
          alt="BIKE UBB"
          className="h-14 w-auto object-contain"
        />
      </div>

      {showRegister && (
        <PhoneModal onClose={() => setShowRegister(false)}>
          <h3 className="text-base font-bold text-[#0F1B29]">Registro de estudiante</h3>
          <div className="mt-3 space-y-2.5 text-xs">
            <input
              placeholder="Nombre completo *"
              value={regNombre}
              onChange={(e) => {
                setRegNombre(e.target.value);
                setRegError(null);
              }}
              className="w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-[#0F1B29]"
            />
            <input
              placeholder="RUT (20.123.456-7)"
              value={regRut}
              onChange={(e) => setRegRut(e.target.value)}
              className="w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-[#0F1B29]"
            />
            <input
              placeholder="Carrera *"
              value={regCarrera}
              onChange={(e) => setRegCarrera(e.target.value)}
              className="w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-[#0F1B29]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                placeholder="Ingreso"
                value={regIngreso}
                onChange={(e) => setRegIngreso(e.target.value)}
                className="w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-[#0F1B29]"
              />
              <input
                placeholder="Campus"
                value={regCampus}
                onChange={(e) => setRegCampus(e.target.value)}
                className="w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-[#0F1B29]"
              />
            </div>
            <input
              placeholder="Correo institucional *"
              value={regCorreoInst}
              onChange={(e) => {
                setRegCorreoInst(e.target.value);
                setRegError(null);
              }}
              className="w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-[#0F1B29]"
            />
            <input
              placeholder="Teléfono"
              value={regTel}
              onChange={(e) => setRegTel(e.target.value)}
              className="w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-[#0F1B29]"
            />
            <input
              placeholder="Correo personal"
              value={regCorreoPers}
              onChange={(e) => setRegCorreoPers(e.target.value)}
              className="w-full rounded-lg border border-[#D6E0EC] px-3 py-2 text-[#0F1B29]"
            />
            {regError && <p className="font-medium text-[#B91C1C]">{regError}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowRegister(false)}
                className="rounded-lg px-3 py-2 font-semibold text-[#4F6074]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() =>
                  onRegisterStudent(
                    {
                      nombre: regNombre,
                      rut: regRut,
                      carrera: regCarrera,
                      anioIngreso: regIngreso,
                      telefono: regTel,
                      correoInstitucional: regCorreoInst,
                      correoPersonal: regCorreoPers,
                      campus: regCampus,
                    },
                    () => setShowRegister(false),
                    setRegError
                  )
                }
                className="rounded-lg bg-[#002D54] px-4 py-2 font-semibold text-white"
              >
                Crear cuenta
              </button>
            </div>
          </div>
        </PhoneModal>
      )}
    </div>
  );
}

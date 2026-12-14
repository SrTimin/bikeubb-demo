import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { resolveVehicleColorSwatch } from "@/utils/formatters";

export function UbbTopBar({
  title,
  badgeText,
  actions,
}: {
  title: string;
  badgeText?: string;
  actions?: ReactNode;
}) {
  const hasSide = Boolean(badgeText || actions);
  return (
    <header className="shrink-0 select-none">
      <div className="relative flex min-h-[54px] items-center bg-[#002D54] px-3 py-2 text-white">
        {badgeText && (
          <span className="absolute left-3.5 rounded border border-[#3898EC]/70 bg-[#3898EC]/20 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#D6EEFF]">
            {badgeText}
          </span>
        )}
        <h1
          className={`w-full truncate text-center text-[19px] font-bold tracking-tight text-white ${
            hasSide ? "px-20" : "px-3"
          }`}
        >
          {title}
        </h1>
        {actions && (
          <div className="absolute right-2 flex items-center gap-0.5">{actions}</div>
        )}
      </div>
      <div className="h-[2.5px] w-full bg-[#3898EC]" />
    </header>
  );
}

export function UbbSectionLabel({
  text,
  trailing,
}: {
  text: string;
  trailing?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <span className="h-3.5 w-[3px] rounded-full bg-[#3898EC]" />
        <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#4F6074]">
          {text}
        </span>
      </div>
      {trailing}
    </div>
  );
}

export function UbbSectionCard({
  children,
  className = "",
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const base = `w-full rounded-xl border border-[#D6E0EC] bg-white ${
    onClick ? "cursor-pointer transition-colors hover:border-[#3898EC]/60 active:scale-[0.995]" : ""
  } ${className}`;
  if (onClick) {
    return (
      <div role="button" tabIndex={0} onClick={onClick} onKeyDown={(e) => e.key === "Enter" && onClick()} className={base}>
        {children}
      </div>
    );
  }
  return <div className={base}>{children}</div>;
}

export function UbbStatusTag({
  text,
  tone = "navy",
}: {
  text: string;
  tone?: "navy" | "sky" | "success" | "warning" | "danger";
}) {
  const styles: Record<string, string> = {
    navy: "bg-[#EAF4FD] text-[#002D54] border-[#002D54]/20",
    sky: "bg-[#EAF4FD] text-[#1565C0] border-[#1565C0]/25",
    success: "bg-[#ECF8F0] text-[#15803D] border-[#15803D]/25",
    warning: "bg-[#FEF6E7] text-[#B45309] border-[#B45309]/25",
    danger: "bg-[#FDF0F0] text-[#B91C1C] border-[#B91C1C]/25",
  };
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${styles[tone]}`}
    >
      {text}
    </span>
  );
}

export function VehicleColorDot({ colorName }: { colorName: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-2.5 shrink-0 rounded-full border border-[#D6E0EC]"
      style={{ backgroundColor: resolveVehicleColorSwatch(colorName) }}
    />
  );
}

export interface BottomNavItem<T extends string> {
  tab: T;
  label: string;
  icon: LucideIcon;
}

export function UbbCurvedBottomBar<T extends string>({
  leftItems,
  rightItems,
  centerItem,
  selectedTab,
  onSelect,
}: {
  leftItems: BottomNavItem<T>[];
  rightItems: BottomNavItem<T>[];
  centerItem: BottomNavItem<T>;
  selectedTab: T;
  onSelect: (tab: T) => void;
}) {
  const centerSelected = selectedTab === centerItem.tab;
  const CenterIcon = centerItem.icon;

  return (
    <nav className="relative shrink-0 select-none bg-[#F4F7FA] pt-4">
      <div className="flex h-[64px] items-center rounded-t-[24px] bg-[#002D54] px-2 shadow-[0_-4px_16px_rgba(0,45,84,0.16)]">
        <div className="flex flex-1 items-center justify-evenly">
          {leftItems.map((item) => {
            const Icon = item.icon;
            const active = selectedTab === item.tab;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => onSelect(item.tab)}
                className={`flex flex-col items-center justify-center rounded-xl px-2.5 py-1 transition-colors ${
                  active ? "text-[#3898EC]" : "text-white/65 hover:text-white"
                }`}
              >
                <Icon className="size-5" strokeWidth={active ? 2.3 : 1.8} />
                <span className={`mt-0.5 text-[10px] ${active ? "font-semibold" : "font-normal"}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="w-[80px] shrink-0" />

        <div className="flex flex-1 items-center justify-evenly">
          {rightItems.map((item) => {
            const Icon = item.icon;
            const active = selectedTab === item.tab;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => onSelect(item.tab)}
                className={`flex flex-col items-center justify-center rounded-xl px-2.5 py-1 transition-colors ${
                  active ? "text-[#3898EC]" : "text-white/65 hover:text-white"
                }`}
              >
                <Icon className="size-5" strokeWidth={active ? 2.3 : 1.8} />
                <span className={`mt-0.5 text-[10px] ${active ? "font-semibold" : "font-normal"}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Protruding circular center button with double ring */}
      <button
        type="button"
        onClick={() => onSelect(centerItem.tab)}
        aria-label={centerItem.label}
        title={centerItem.label}
        className="absolute top-0 left-1/2 flex size-[68px] -translate-x-1/2 items-center justify-center rounded-full bg-white shadow-md transition-transform active:scale-95"
      >
        <span
          className={`flex size-[58px] items-center justify-center rounded-full transition-colors ${
            centerSelected ? "bg-[#3898EC]/50" : "bg-[#3898EC]/35"
          }`}
        >
          <span
            className={`flex size-[48px] items-center justify-center rounded-full text-white transition-colors ${
              centerSelected ? "bg-[#3898EC]" : "bg-[#155694]"
            }`}
          >
            <CenterIcon className="size-6" />
          </span>
        </span>
      </button>
    </nav>
  );
}

export function PhoneModal({
  children,
  onClose,
}: {
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-[#001D38]/55 p-4 backdrop-blur-[1.5px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[88%] w-full max-w-[340px] overflow-y-auto rounded-2xl border border-[#D6E0EC] bg-white p-5 shadow-2xl phone-scroll">
        {children}
      </div>
    </div>
  );
}

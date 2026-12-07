import { LogOut, Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { signOut } from "../lib/supabase";
import { type Theme, useTheme } from "../lib/theme";

type Props = {
  email?: string | null;
  onSignOut?: () => void;
};

const THEME_OPTIONS: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export function getInitials(email?: string | null): string {
  if (!email) return "U";
  const local = email.split("@")[0] ?? "";
  const parts = local.split(/[._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return local.slice(0, 2).toUpperCase() || "U";
}

export function UserMenu({ email = null, onSignOut }: Props) {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const initials = getInitials(email);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="User menu"
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex size-8 items-center justify-center rounded-full bg-sea-green text-[12px] font-semibold text-midnight hover:opacity-90"
      >
        {initials}
      </button>
      {open && (
        <div
          role="menu"
          aria-label="User menu"
          className="absolute right-0 z-50 mt-2 w-56 rounded-panel border border-border bg-panel p-2 shadow-lg"
        >
          {email && <div className="border-b border-border px-2.5 py-2 text-[12px] text-muted truncate">{email}</div>}
          <div className="py-1.5">
            <div className="px-2.5 pb-1 text-[11px] font-semibold tracking-wide text-muted uppercase">Theme</div>
            <div className="flex flex-col gap-0.5">
              {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
                const active = theme === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    onClick={() => setTheme(value)}
                    className={`flex w-full items-center gap-2 rounded-control px-2.5 py-1.5 text-left text-[13px] ${
                      active ? "bg-sea-green font-semibold text-midnight" : "hover:bg-page"
                    }`}
                  >
                    <Icon size={15} aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="border-t border-border pt-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                void (onSignOut ?? signOut)();
              }}
              className="flex w-full items-center gap-2 rounded-control px-2.5 py-1.5 text-left text-[13px] hover:bg-page"
            >
              <LogOut size={15} aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

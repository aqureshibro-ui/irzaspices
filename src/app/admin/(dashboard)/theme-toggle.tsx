"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/theme";

/**
 * Hydration-safe toggle: both icons are always rendered and swapped by the
 * `dark` class on <html> (set before paint), so server and client markup match.
 */
export function AdminThemeToggle() {
  const { toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      className="admin-topbar-icon"
      aria-label="Toggle light or dark theme"
      title="Toggle light or dark theme"
    >
      <Sun className="hidden h-[17px] w-[17px] dark:block" strokeWidth={1.8} />
      <Moon className="block h-[17px] w-[17px] dark:hidden" strokeWidth={1.8} />
    </button>
  );
}

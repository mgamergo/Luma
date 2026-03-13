import { storage } from "@/lib/mmkv";
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import { useColorScheme as useRNColorScheme } from "react-native";

type ThemeMode = "light" | "dark" | "system";

interface ThemeContextValue {
  /** The resolved theme: always "light" or "dark" */
  theme: "light" | "dark";
  /** The user's preference (includes "system") */
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  themeMode: "dark",
  setThemeMode: () => {},
  isDark: true,
});

const STORAGE_KEY = "app-theme-mode";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useRNColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>("dark");
  const [loaded, setLoaded] = useState(false);

  // Load persisted preference
  useEffect(() => {
    (async () => {
      const saved = await storage.getString(STORAGE_KEY);
      if (saved === "light" || saved === "dark" || saved === "system") {
        setThemeModeState(saved);
      }
      setLoaded(true);
    })();
  }, []);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    storage.set(STORAGE_KEY, mode);
  }, []);

  const resolved: "light" | "dark" =
    themeMode === "system"
      ? systemScheme === "light"
        ? "light"
        : "dark"
      : themeMode;

  if (!loaded) return null;

  return (
    <ThemeContext.Provider
      value={{
        theme: resolved,
        themeMode,
        setThemeMode,
        isDark: resolved === "dark",
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

import { useAppSelector } from "@/store/hooks";
import { selectSettings } from "@/store/settingsSlice";
import { useEffect, type ReactNode } from "react";

interface ThemeProviderProps {
  children: ReactNode;
}

function ThemeProvider({ children }: ThemeProviderProps) {
  const { theme } = useAppSelector(selectSettings);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return children;
}

export default ThemeProvider;

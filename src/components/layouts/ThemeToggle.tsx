import { Moon, Sun } from "lucide-react";
import { Button } from "../ui/Button";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectSettings, setTheme } from "@/store/settingsSlice";

export function ThemeToggle() {
  const dispatch = useAppDispatch();
  const { theme } = useAppSelector(selectSettings);

  const isDark = theme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => dispatch(setTheme(isDark ? "light" : "dark"))}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
    >
      {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </Button>
  );
}

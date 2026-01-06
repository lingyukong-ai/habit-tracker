import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

// Simple localStorage-based theme for immediate loading
function getStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem('habit-tracker-theme');
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // localStorage might be unavailable
  }
  return 'light';
}

function storeTheme(theme: Theme) {
  try {
    localStorage.setItem('habit-tracker-theme', theme);
  } catch {
    // localStorage might be unavailable
  }
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  // Initialize immediately from localStorage for fast first paint
  const [theme, setThemeState] = useState<Theme>(getStoredTheme);

  // Apply theme class immediately
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    storeTheme(newTheme);
  };

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}


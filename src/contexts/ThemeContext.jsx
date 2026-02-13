import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  // Começa verificando: Tem algo salvo? Se não, USA DARK (Preto).
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('dim-theme');
    return saved || 'dark'; // <--- Padrão é Escuro
  });

  useEffect(() => {
    const root = window.document.documentElement;
    
    // Limpa classes antigas e aplica a nova
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    
    localStorage.setItem('dim-theme', theme);
  }, [theme]);

  function toggleTheme() {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
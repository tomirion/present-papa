import { Link, NavLink, Route, Routes } from 'react-router-dom';

import { AppLanguageProvider, useAppLanguage } from './context/AppLanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { translations } from './locale/copy';
import IdeationWizard from './pages/IdeationWizard';
import Settings from './pages/Settings';
import Library from './pages/Library';
import { cn } from './lib/utils';
import LoginGate from './pages/LoginGate';
import { AuthProvider, useAuth } from './context/AuthContext';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'inline-flex items-center justify-center rounded-full px-3 py-2 text-sm font-medium transition-colors',
    'text-muted-foreground hover:text-foreground hover:bg-muted/60 dark:text-white/70 dark:hover:text-white',
    isActive && 'bg-primary/15 text-foreground shadow-sm ring-1 ring-primary/35 dark:text-white'
  );

const AuthedShell = () => {
  const { language } = useAppLanguage();
  const copy = translations[language];

  return (
    <div className="flex min-h-screen flex-col text-foreground">
      <header className="sticky top-0 z-50 border-b border-border/50 bg-card/80 backdrop-blur-xl shadow-panel dark:bg-background/80">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-sm font-semibold uppercase tracking-[0.3em] text-muted-foreground">
            {copy.brand}
          </Link>
          <nav className="flex items-center gap-2">
            <NavLink to="/" className={navLinkClass} end>
              {copy.navPrompt}
            </NavLink>
            <NavLink to="/library" className={navLinkClass}>
              {copy.navLibrary}
            </NavLink>
            <NavLink to="/settings" className={navLinkClass}>
              {copy.navSettings}
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10">
        <Routes>
          <Route path="/" element={<IdeationWizard />} />
          <Route path="/library" element={<Library />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  );
};

const AppContent = () => {
  const { isAuthenticated, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return (
      <div className="grid min-h-screen place-items-center bg-app-dark text-muted-foreground dark:bg-app-dark">
        <p className="text-sm uppercase tracking-[0.4em]">Preparing studio…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginGate />;
  }

  return (
    <AppLanguageProvider>
      <AuthedShell />
    </AppLanguageProvider>
  );
};

const App = () => (
  <ThemeProvider>
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  </ThemeProvider>
);

export default App;

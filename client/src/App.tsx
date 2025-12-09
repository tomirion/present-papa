import { Link, NavLink, Route, Routes } from 'react-router-dom';

import IdeationWizard from './pages/IdeationWizard';
import Library from './pages/Library';
import Settings from './pages/Settings';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `nav-link${isActive ? ' nav-link--active' : ''}`;

const App = () => (
  <div className="app-shell">
    <header className="app-header">
      <div className="app-header__inner">
        <Link to="/" className="brand">
          Suno Song Gift
        </Link>
        <nav className="nav">
          <NavLink to="/" className={navLinkClass} end>
            Create
          </NavLink>
          <NavLink to="/library" className={navLinkClass}>
            Library
          </NavLink>
          <NavLink to="/settings" className={navLinkClass}>
            Settings
          </NavLink>
        </nav>
      </div>
    </header>
    <main className="app-main">
      <Routes>
        <Route path="/" element={<IdeationWizard />} />
        <Route path="/library" element={<Library />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </main>
  </div>
);

export default App;

import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, History, Home, X, Timer } from 'lucide-react';
import CreditLink from './CreditLink';
import './Navbar.css';

const Navbar = ({ theme, toggleTheme, isPomoOpen, setIsPomoOpen }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <Link to="/" className="navbar-logo" onClick={() => setIsOpen(false)}>
            <span className="logo-icon">🎓</span>
            <span className="logo-text">GA<span className="logo-accent">IA</span></span>
          </Link>
          <CreditLink placement="header" />
        </div>

        <nav className="navbar-nav" aria-label="Ana gezinme">
          <Link to="/" className={`nav-item ${isActive('/') ? 'active' : ''}`} aria-current={isActive('/') ? 'page' : undefined}>
            <Home size={18} aria-hidden="true" />
            <span>Ana Sayfa</span>
          </Link>
          <Link to="/history" className={`nav-item ${isActive('/history') ? 'active' : ''}`} aria-current={isActive('/history') ? 'page' : undefined}>
            <History size={18} aria-hidden="true" />
            <span>Geçmiş</span>
          </Link>
        </nav>

        <div className="navbar-actions">
          <button type="button"
            className={`icon-btn ${isPomoOpen ? 'active' : ''}`} 
            onClick={() => setIsPomoOpen(!isPomoOpen)} 
            aria-label="Pomodoro Zamanlayıcı"
            title="Pomodoro Zamanlayıcı"
          >
            <Timer size={18} />
          </button>
          <button type="button"
            className="icon-btn" 
            onClick={toggleTheme} 
            aria-label="Tema Değiştir"
            title={theme === 'light' ? 'Koyu Moda Geç' : 'Aydınlık Moda Geç'}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          
          <button type="button"
            className="icon-btn mobile-toggle" 
            onClick={() => setIsOpen(!isOpen)} 
            aria-label="Menüyü Aç/Kapat"
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {isOpen && (
        <nav id="mobile-navigation" className="mobile-nav animate-fade-in" aria-label="Mobil gezinme">
          <Link to="/" className={isActive('/') ? 'active' : ''} aria-current={isActive('/') ? 'page' : undefined} onClick={() => setIsOpen(false)}>
            <Home size={18}/> Ana Sayfa
          </Link>
          <Link to="/history" className={isActive('/history') ? 'active' : ''} aria-current={isActive('/history') ? 'page' : undefined} onClick={() => setIsOpen(false)}>
            <History size={18}/> Geçmiş
          </Link>
        </nav>
      )}
    </header>
  );
};

export default Navbar;

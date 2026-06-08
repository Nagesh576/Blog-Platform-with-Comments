import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sun, Moon, PenSquare, LogOut, Bookmark, Search, Menu, X, User } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout, theme, toggleTheme } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/');
    }
  };

  const handleLogout = () => {
    logout();
    setShowDropdown(false);
    navigate('/');
  };

  const isLinkActive = (path: string) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="container nav-container">
        {/* Logo */}
        <Link to="/" className="logo">
          <span style={{ fontSize: '1.8rem', fontWeight: 800 }}>🖋️</span>
          <span>Inkspire</span>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="nav-search-form" style={{ display: 'none' }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field"
              style={{
                paddingLeft: '2.5rem',
                height: '2.25rem',
                fontSize: '0.85rem',
                width: '200px',
                borderRadius: '9999px',
                transition: 'width 0.3s ease',
              }}
              onFocus={(e) => (e.target.style.width = '280px')}
              onBlur={(e) => (e.target.style.width = '200px')}
            />
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: '1rem',
                color: 'hsl(var(--muted-foreground-hsl))',
                pointerEvents: 'none',
              }}
            />
          </div>
        </form>
        {/* Style the search bar inline wrapper */}
        <style>{`
          @media (min-width: 768px) {
            .nav-search-form { display: block !important; }
          }
        `}</style>

        {/* Desktop Navigation Links */}
        <ul className="nav-links" style={{ display: 'none' }}>
          <li>
            <Link to="/" className={`nav-link ${isLinkActive('/') ? 'active' : ''}`}>
              Home
            </Link>
          </li>
          {user && (
            <>
              <li>
                <Link to="/bookmarks" className={`nav-link ${isLinkActive('/bookmarks') ? 'active' : ''}`}>
                  Bookmarks
                </Link>
              </li>
              <li>
                <Link to="/write" className={`nav-link ${isLinkActive('/write') ? 'active' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <PenSquare size={16} />
                  Write
                </Link>
              </li>
            </>
          )}
        </ul>
        <style>{`
          @media (min-width: 992px) {
            .nav-links { display: flex !important; }
          }
        `}</style>

        {/* Action Buttons */}
        <div className="nav-actions">
          {/* Theme Toggle */}
          <button onClick={toggleTheme} className="btn btn-icon" aria-label="Toggle Theme">
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {/* User Section / Auth Trigger */}
          {user ? (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="btn btn-secondary"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.375rem 0.75rem',
                  borderRadius: '9999px',
                }}
              >
                <img
                  src={user.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(user.name)}`}
                  alt={user.name}
                  style={{ width: '1.75rem', height: '1.75rem', borderRadius: '50%', objectFit: 'cover' }}
                />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, maxWidth: '80px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.name}
                </span>
              </button>

              {/* Profile Dropdown Menu */}
              {showDropdown && (
                <>
                  <div
                    onClick={() => setShowDropdown(false)}
                    style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10 }}
                  ></div>
                  <div
                    className="glass-card"
                    style={{
                      position: 'absolute',
                      top: '3rem',
                      right: 0,
                      width: '200px',
                      padding: '0.75rem',
                      zIndex: 20,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.25rem',
                    }}
                  >
                    <div style={{ padding: '0.5rem', borderBottom: '1px solid hsl(var(--border-hsl))', marginBottom: '0.5rem' }}>
                      <p style={{ fontWeight: 700, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</p>
                      <p style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground-hsl))', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {user.email}
                      </p>
                      <span className="badge" style={{ fontSize: '0.65rem', marginTop: '0.25rem', padding: '0.125rem 0.5rem' }}>
                        {user.role}
                      </span>
                    </div>

                    <Link
                      to="/bookmarks"
                      onClick={() => setShowDropdown(false)}
                      className="btn btn-ghost"
                      style={{ justifyContent: 'flex-start', padding: '0.5rem', fontSize: '0.85rem' }}
                    >
                      <Bookmark size={16} /> Bookmarks
                    </Link>

                    <Link
                      to="/write"
                      onClick={() => setShowDropdown(false)}
                      className="btn btn-ghost"
                      style={{ justifyContent: 'flex-start', padding: '0.5rem', fontSize: '0.85rem' }}
                    >
                      <PenSquare size={16} /> Write Article
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="btn btn-ghost"
                      style={{
                        justifyContent: 'flex-start',
                        padding: '0.5rem',
                        fontSize: '0.85rem',
                        color: 'hsl(0 84.2% 60.2%)',
                      }}
                    >
                      <LogOut size={16} /> Log Out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <Link to="/auth" className="btn btn-primary" style={{ padding: '0.5rem 1.25rem', borderRadius: '9999px' }}>
              Sign In
            </Link>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="btn btn-icon"
            style={{ display: 'flex' }}
          >
            {showMobileMenu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {showMobileMenu && (
        <div
          className="glass-card animate-fade-up"
          style={{
            position: 'absolute',
            top: '4.5rem',
            left: '1rem',
            right: '1rem',
            zIndex: 40,
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            padding: '1.5rem',
          }}
        >
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field"
                style={{ paddingLeft: '2.5rem' }}
              />
              <Search
                size={16}
                style={{ position: 'absolute', left: '1rem', color: 'hsl(var(--muted-foreground-hsl))' }}
              />
            </div>
          </form>

          <Link
            to="/"
            onClick={() => setShowMobileMenu(false)}
            className="nav-link"
            style={{ padding: '0.5rem 0', fontWeight: 600 }}
          >
            Home
          </Link>

          {user ? (
            <>
              <Link
                to="/bookmarks"
                onClick={() => setShowMobileMenu(false)}
                className="nav-link"
                style={{ padding: '0.5rem 0', fontWeight: 600 }}
              >
                Bookmarks
              </Link>
              <Link
                to="/write"
                onClick={() => setShowMobileMenu(false)}
                className="nav-link"
                style={{ padding: '0.5rem 0', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <PenSquare size={16} /> Write Article
              </Link>
              <button
                onClick={handleLogout}
                className="btn btn-secondary"
                style={{ justifyContent: 'center', color: 'hsl(0 84.2% 60.2%)' }}
              >
                <LogOut size={16} /> Log Out
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              onClick={() => setShowMobileMenu(false)}
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              Sign In
            </Link>
          )}
        </div>
      )}

      {/* Hide desktop mobile toggle menu button */}
      <style>{`
        @media (min-width: 992px) {
          .nav-actions button:last-child { display: none !important; }
        }
      `}</style>
    </nav>
  );
};

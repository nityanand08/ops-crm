import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import {
  ScrollProgressBar,
  useWindowScroll,
} from '@/components/motion/ScrollChoreography';
import {
  ArrowUpRight,
  LogOut,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react';

const Navbar = () => {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { resolvedTheme, setTheme } = useTheme();
  const { scrollY } = useWindowScroll();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const scrolled = scrollY > 14;
  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${scrolled
        ? 'bg-background/90 backdrop-blur-md border-b border-border/90'
        : 'bg-background/70 backdrop-blur-sm border-b border-transparent'
        }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`flex justify-between items-center transition-[height] duration-300 ${scrolled ? 'h-14' : 'h-16'
            }`}
        >
          {/* Editorial Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-3 group"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <span className="w-7 h-7 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-serif italic text-lg leading-none">
              O
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-base font-bold tracking-tight text-foreground">
                OpsCRM
              </span>
              <span className="font-mono text-[10px] tracking-wider uppercase text-muted-foreground">
                CRM / 22
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {[
              { to: '/', label: 'Overview' },
              // { to: '/candidate-page', label: 'Directory' },
              ...(isAuthenticated
                ? [
                  { to: '/admin-dashboard', label: 'Dashboard' },
                  // { to: '/candidate-enrollment', label: 'Enroll' },
                ]
                : []),
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors ${isActive(item.to)
                  ? 'text-foreground font-semibold bg-secondary/80'
                  : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                {item.label}
              </Link>
            ))}

            <div className="w-px h-4 bg-border mx-2" />

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-md text-muted-foreground hover:text-foreground"
              onClick={() =>
                setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
              }
              title="Toggle theme"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            {isAuthenticated ? (
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="h-8 rounded-md text-xs gap-1.5 ml-1"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </Button>
            ) : (
              <Link to="/admin-login" className="ml-1">
                <Button
                  size="sm"
                  className="h-8 rounded-md px-3.5 text-xs font-medium gap-1"
                >
                  Open Workspace
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            )}
          </nav>

          {/* Mobile Controls */}
          <div className="md:hidden flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-md"
              onClick={() =>
                setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
              }
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="h-8 w-8 rounded-md"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden pb-4 pt-2 border-t border-border/80 flex flex-col gap-1">
            <Link
              to="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 text-sm rounded-md hover:bg-secondary"
            >
              Overview
            </Link>
            <Link
              to="/candidate-page"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 text-sm rounded-md hover:bg-secondary"
            >
              Directory
            </Link>
            {isAuthenticated ? (
              <>
                <Link
                  to="/admin-dashboard"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-3 py-2 text-sm rounded-md hover:bg-secondary"
                >
                  Dashboard v22
                </Link>
                <Link
                  to="/candidate-enrollment"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-3 py-2 text-sm rounded-md hover:bg-secondary"
                >
                  Enroll Candidate
                </Link>
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  size="sm"
                  className="justify-start gap-2 mt-2"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </Button>
              </>
            ) : (
              <Link
                to="/admin-login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="mt-2"
              >
                <Button size="sm" className="w-full gap-1.5">
                  Open Workspace
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Hairline scroll-progress rail */}
      <ScrollProgressBar />
    </header>
  );
};

export default Navbar;

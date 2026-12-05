import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useAuth } from '@/contexts/AuthContext';
import { Candidate, useCandidate } from '@/contexts/CandidateContext';
import { CommandPalette } from '@/components/CommandPalette';
import {
  ScrollProgressBar,
  useWindowScroll,
} from '@/components/motion/ScrollChoreography';
import { getStatusStyle, formatShortDate } from '@/lib/candidateUtils';
import {
  BarChart3,
  Bell,
  ChevronLeft,
  ChevronRight,
  Command,
  Home,
  Kanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Sun,
  UserPlus,
  Users,
} from 'lucide-react';

interface WorkspaceShellProps {
  children: React.ReactNode;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  onSelectCandidate?: (candidate: Candidate) => void;
  pageTitle?: string;
  pageBadge?: string;
  headerActions?: React.ReactNode;
  showScrollTelemetry?: boolean;
}

export function WorkspaceShell({
  children,
  activeTab,
  onTabChange,
  onSelectCandidate,
  pageTitle = 'Dashboard',
  pageBadge = 'v22',
  headerActions,
  showScrollTelemetry = false,
}: WorkspaceShellProps) {
  const { user, logout } = useAuth();
  const { candidates } = useCandidate();
  const location = useLocation();
  const navigate = useNavigate();
  const { resolvedTheme, setTheme } = useTheme();
  const { scrollY } = useWindowScroll();

  const [collapsed, setCollapsed] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDashboard = location.pathname === '/admin-dashboard';
  const showCompactMetrics = showScrollTelemetry && scrollY > 190;

  const newCount = candidates.filter((c) => c.status === 'New').length;
  const activeCount = candidates.filter(
    (c) => c.status === 'Screened' || c.status === 'Interviewed'
  ).length;
  const hiredCount = candidates.filter((c) => c.status === 'Hired').length;
  const hirePct =
    candidates.length > 0
      ? ((hiredCount / candidates.length) * 100).toFixed(1)
      : '0.0';

  const recentUpdates = [...candidates]
    .sort(
      (a, b) =>
        new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime()
    )
    .slice(0, 4);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    {
      label: 'Overview',
      icon: LayoutDashboard,
      active: isDashboard && (!activeTab || activeTab === 'overview'),
      badge: undefined,
      onClick: () => {
        if (isDashboard && onTabChange) {
          onTabChange('overview');
        } else {
          navigate('/admin-dashboard');
        }
        setMobileOpen(false);
      },
    },
    // {
    //   label: 'Pipeline Board',
    //   icon: Kanban,
    //   active: isDashboard && activeTab === 'pipeline',
    //   badge: activeCount > 0 ? String(activeCount) : undefined,
    //   onClick: () => {
    //     if (isDashboard && onTabChange) {
    //       onTabChange('pipeline');
    //     } else {
    //       navigate('/admin-dashboard?tab=pipeline');
    //     }
    //     setMobileOpen(false);
    //   },
    // },
    // {
    //   label: 'Analytics',
    //   icon: BarChart3,
    //   active: isDashboard && activeTab === 'analytics',
    //   badge: undefined,
    //   onClick: () => {
    //     if (isDashboard && onTabChange) {
    //       onTabChange('analytics');
    //     } else {
    //       navigate('/admin-dashboard?tab=analytics');
    //     }
    //     setMobileOpen(false);
    //   },
    // },
    {
      label: 'Directory',
      icon: Users,
      active: location.pathname === '/candidate-page',
      badge: String(candidates.length),
      onClick: () => {
        navigate('/candidate-page');
        setMobileOpen(false);
      },
    },
    // {
    //   label: 'Enroll Candidate',
    //   icon: UserPlus,
    //   active: location.pathname === '/candidate-enrollment',
    //   badge: undefined,
    //   onClick: () => {
    //     navigate('/candidate-enrollment');
    //     setMobileOpen(false);
    //   },
    // },
  ];

  const SidebarBody = ({ isMobile = false }: { isMobile?: boolean }) => {
    const isCompact = collapsed && !isMobile;

    return (
      <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground">
        {/* Wordmark Header */}
        <div
          className={`h-14 flex items-center border-b border-sidebar-border shrink-0 ${
            isCompact ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <Link
            to="/"
            className="flex items-center gap-2.5 min-w-0"
            onClick={() => setMobileOpen(false)}
          >
            <span className="w-8 h-8 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-serif italic text-lg leading-none shrink-0">
              O
            </span>
            {!isCompact && (
              <div className="min-w-0">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display font-bold text-sm tracking-tight text-foreground truncate">
                    OpsCRM
                  </span>
                  {/* <span className="font-mono text-[10px] text-signal font-semibold">
                    22
                  </span> */}
                </div>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation Links */}
        <div
          className={`flex-1 overflow-y-auto v22-subtle-scroll space-y-6 ${
            isCompact ? 'px-2 py-3' : 'p-3'
          }`}
        >
          <div className={isCompact ? 'space-y-1.5 flex flex-col items-center' : 'space-y-0.5'}>
            {!isCompact && (
              <p className="px-2.5 pb-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Workspace
              </p>
            )}
            {navItems.map((item) => {
              const Icon = item.icon;
              const btn = (
                <button
                  key={item.label}
                  onClick={item.onClick}
                  className={`flex items-center rounded-lg text-[13px] font-medium transition-colors relative ${
                    item.active
                      ? 'bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] border border-border/90'
                      : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-foreground border border-transparent'
                  } ${
                    isCompact
                      ? 'w-10 h-10 justify-center p-0'
                      : 'w-full gap-2.5 px-2.5 py-2 justify-between'
                  }`}
                >
                  {item.active && (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r bg-signal" />
                  )}
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        item.active ? 'text-signal' : 'text-muted-foreground'
                      }`}
                    />
                    {!isCompact && <span className="truncate">{item.label}</span>}
                  </span>
                  {!isCompact && item.badge && (
                    <span
                      className={`text-[11px] font-mono px-1.5 py-0.5 rounded ${
                        item.active
                          ? 'bg-secondary text-foreground font-semibold'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );

              if (isCompact) {
                return (
                  <Tooltip key={item.label} delayDuration={120}>
                    <TooltipTrigger asChild>{btn}</TooltipTrigger>
                    <TooltipContent side="right" className="flex items-center gap-2 text-xs">
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
                          {item.badge}
                        </span>
                      )}
                    </TooltipContent>
                  </Tooltip>
                );
              }

              return btn;
            })}
          </div>

          {/* Pipeline Ledger Mini Card */}
          {!isCompact && (
            <div className="p-3 rounded-lg bg-card border border-border/90 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Ledger Snapshot
                </span>
                <span className="font-mono text-[10px] font-semibold text-signal">
                  {hirePct}%
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="py-1.5 rounded-md bg-muted/60">
                  <p className="text-sm font-bold font-mono tabular-nums text-foreground">
                    {newCount}
                  </p>
                  <p className="text-[10px] text-muted-foreground">New</p>
                </div>
                <div className="py-1.5 rounded-md bg-muted/60">
                  <p className="text-sm font-bold font-mono tabular-nums text-signal">
                    {activeCount}
                  </p>
                  <p className="text-[10px] text-muted-foreground">Active</p>
                </div>
                <div className="py-1.5 rounded-md bg-muted/60">
                  <p className="text-sm font-bold font-mono tabular-nums text-[#15803D] dark:text-[#86EFAC]">
                    {hiredCount}
                  </p>
                  <p className="text-[10px] text-muted-foreground">Hired</p>
                </div>
              </div>
            </div>
          )}

          {/* Secondary Links */}
          {/* <div className="space-y-0.5">
            {!isCompact && (
              <p className="px-2.5 pb-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                External
              </p>
            )}
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              title={isCompact ? 'Public Portal' : undefined}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-foreground transition-colors ${isCompact ? 'justify-center' : ''
                }`}
            >
              <Home className="w-4 h-4 text-muted-foreground shrink-0" />
              {!isCompact && <span>Landing Portal</span>}
            </Link>
          </div> */}
        </div>

        {/* Account Footer */}
        <div
          className={`border-t border-sidebar-border shrink-0 ${
            isCompact ? 'p-2.5 flex flex-col items-center gap-2' : 'p-3'
          }`}
        >
          {isCompact ? (
            <>
              <Tooltip delayDuration={120}>
                <TooltipTrigger asChild>
                  <div className="w-9 h-9 rounded-lg bg-primary text-primary-foreground font-mono font-semibold text-xs flex items-center justify-center cursor-default">
                    {user?.name ? user.name.slice(0, 2).toUpperCase() : 'AD'}
                  </div>
                </TooltipTrigger>
                <TooltipContent side="right" className="text-xs">
                  <p className="font-semibold">{user?.name || 'Admin User'}</p>
                  <p className="text-muted-foreground">{user?.email || 'admin@crm.com'}</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip delayDuration={120}>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive"
                    onClick={handleLogout}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right" className="text-xs">
                  Sign out
                </TooltipContent>
              </Tooltip>
            </>
          ) : (
            <div className="flex items-center justify-between gap-2.5 p-2 rounded-lg bg-card border border-border/80">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-md bg-primary text-primary-foreground font-mono font-semibold text-[11px] flex items-center justify-center shrink-0">
                  {user?.name ? user.name.slice(0, 2).toUpperCase() : 'AD'}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">
                    {user?.name || 'Admin User'}
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {user?.email || 'admin@crm.com'}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 rounded-md text-muted-foreground hover:text-destructive shrink-0"
                onClick={handleLogout}
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-sidebar-border sticky top-0 h-screen z-40 transition-[width] duration-200 ${
          collapsed ? 'w-[68px]' : 'w-[244px]'
        }`}
      >
        <SidebarBody />
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-4 z-40 w-6 h-6 rounded-full border border-border bg-card shadow-sm flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight className="w-3.5 h-3.5" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5" />
          )}
        </button>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Scroll-Aware Sticky Command Header */}
        <header className="sticky top-0 z-30 bg-background/90 backdrop-blur-md border-b border-border/80">
          <div className="h-14 px-4 sm:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="lg:hidden h-8 w-8 rounded-md"
                  >
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-[256px]">
                  <SidebarBody isMobile />
                </SheetContent>
              </Sheet>

              <div className="flex items-center gap-2.5 min-w-0">
                <h1 className="font-display font-bold text-sm sm:text-base tracking-tight truncate">
                  {pageTitle}
                </h1>
                {pageBadge && (
                  <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-secondary text-muted-foreground hidden sm:inline-block">
                    {pageBadge}
                  </span>
                )}
              </div>

              {/* Scroll-Driven Compact KPI Telemetry Strip */}
              {showScrollTelemetry && (
                <div
                  className={`hidden xl:flex items-center gap-4 ml-4 pl-4 border-l border-border/80 text-xs transition-all duration-300 ${showCompactMetrics
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 -translate-y-2 pointer-events-none'
                    }`}
                >
                  <span className="font-mono text-muted-foreground">
                    TOTAL{' '}
                    <strong className="text-foreground">{candidates.length}</strong>
                  </span>
                  <span className="font-mono text-muted-foreground">
                    ACTIVE{' '}
                    <strong className="text-signal">{activeCount}</strong>
                  </span>
                  <span className="font-mono text-muted-foreground">
                    HIRED{' '}
                    <strong className="text-[#15803D] dark:text-[#86EFAC]">
                      {hiredCount}
                    </strong>
                  </span>
                  <span className="font-mono text-muted-foreground">
                    CONV <strong className="text-foreground">{hirePct}%</strong>
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={() => setCommandOpen(true)}
                className="hidden md:flex items-center gap-2.5 h-8 px-2.5 rounded-md border border-border bg-card hover:border-foreground/30 text-xs text-muted-foreground transition-colors w-48 lg:w-56 justify-between"
              >
                <span className="flex items-center gap-2">
                  <Search className="w-3.5 h-3.5" />
                  <span>Jump to...</span>
                </span>
                <kbd className="inline-flex items-center gap-0.5 font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border/80">
                  <Command className="w-2.5 h-2.5" />K
                </kbd>
              </button>

              <Button
                variant="ghost"
                size="icon"
                className="md:hidden h-8 w-8 rounded-md"
                onClick={() => setCommandOpen(true)}
              >
                <Search className="w-4 h-4" />
              </Button>

              {headerActions}

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-md relative"
                    title="Recent updates"
                  >
                    <Bell className="w-4 h-4" />
                    {newCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-signal" />
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-80 p-0 rounded-xl">
                  <div className="p-3 border-b border-border flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider font-semibold">
                      Recent Activity
                    </span>
                    <span className="font-mono text-[11px] text-signal font-semibold">
                      {newCount} new
                    </span>
                  </div>
                  <div className="divide-y divide-border/60 max-h-72 overflow-y-auto">
                    {recentUpdates.map((c) => {
                      const st = getStatusStyle(c.status);
                      return (
                        <button
                          key={c.id}
                          onClick={() => onSelectCandidate?.(c)}
                          className="w-full text-left p-3 hover:bg-muted/50 transition-colors flex items-start gap-2.5"
                        >
                          <span
                            className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${st.dot}`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-foreground truncate">
                              {c.name}{' '}
                              <span className="text-muted-foreground font-normal">
                                · {c.status}
                              </span>
                            </p>
                            <p className="text-[11px] text-muted-foreground truncate">
                              {c.jobRole} · {formatShortDate(c.lastUpdated)}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>

              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-md"
                onClick={() =>
                  setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
                }
                title="Toggle theme"
              >
                {resolvedTheme === 'dark' ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </Button>

              <Link to="/candidate-enrollment">
                <Button size="sm" className="h-8 rounded-md px-3 gap-1.5 text-xs">
                  <Plus className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Enroll</span>
                </Button>
              </Link>
            </div>
          </div>

          {/* Hairline Scroll Progress Rail */}
          <ScrollProgressBar />
        </header>

        {/* Workspace Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5 pb-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>

      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        onSelectCandidate={onSelectCandidate}
      />
    </div>
  );
}

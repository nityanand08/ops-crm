import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { WorkspaceShell } from '@/components/WorkspaceShell';
import { CandidateDetailSheet } from '@/components/CandidateDetailSheet';
import { PipelineKanban } from '@/components/dashboard/PipelineKanban';
import { AnalyticsDeepDive } from '@/components/dashboard/AnalyticsDeepDive';
import {
  AnimatedBarFill,
  AnimatedNumber,
  ScrollReveal,
} from '@/components/motion/ScrollChoreography';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Candidate, useCandidate } from '@/contexts/CandidateContext';
import { useToast } from '@/hooks/use-toast';
import {
  STATUS_ORDER,
  computeMatchScore,
  exportCandidatesToCSV,
  formatShortDate,
  getAvatarTone,
  getInitials,
  getStatusStyle,
} from '@/lib/candidateUtils';
import {
  ArrowUpRight,
  BarChart3,
  Download,
  Eye,
  Kanban,
  LayoutDashboard,
  RotateCcw,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';

type TimeRange = '7D' | '30D' | '90D' | 'ALL';
type DashboardTab = 'overview' | 'pipeline' | 'analytics';

const VELOCITY_SERIES: Record<
  TimeRange,
  Array<{ label: string; applicants: number; screened: number; hired: number }>
> = {
  '7D': [
    { label: 'Mon', applicants: 6, screened: 4, hired: 1 },
    { label: 'Tue', applicants: 9, screened: 6, hired: 2 },
    { label: 'Wed', applicants: 7, screened: 5, hired: 1 },
    { label: 'Thu', applicants: 12, screened: 8, hired: 3 },
    { label: 'Fri', applicants: 10, screened: 7, hired: 2 },
    { label: 'Sat', applicants: 5, screened: 3, hired: 1 },
    { label: 'Sun', applicants: 8, screened: 6, hired: 2 },
  ],
  '30D': [
    { label: 'Wk 1', applicants: 22, screened: 15, hired: 4 },
    { label: 'Wk 2', applicants: 28, screened: 19, hired: 5 },
    { label: 'Wk 3', applicants: 34, screened: 24, hired: 7 },
    { label: 'Wk 4', applicants: 41, screened: 29, hired: 9 },
  ],
  '90D': [
    { label: 'Sep', applicants: 68, screened: 44, hired: 11 },
    { label: 'Oct', applicants: 84, screened: 58, hired: 16 },
    { label: 'Nov', applicants: 102, screened: 71, hired: 21 },
    { label: 'Dec', applicants: 118, screened: 85, hired: 26 },
  ],
  ALL: [
    { label: 'Q1', applicants: 140, screened: 92, hired: 22 },
    { label: 'Q2', applicants: 195, screened: 128, hired: 34 },
    { label: 'Q3', applicants: 248, screened: 171, hired: 47 },
    { label: 'Q4', applicants: 312, screened: 218, hired: 64 },
  ],
};

const AdminDashboard = () => {
  const { candidates, updateCandidate, deleteCandidate, resetSampleCandidates } =
    useCandidate();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = (searchParams.get('tab') as DashboardTab) || 'overview';
  const [activeTab, setActiveTab] = useState<DashboardTab>(
    ['overview', 'pipeline', 'analytics'].includes(initialTab)
      ? initialTab
      : 'overview'
  );
  const [timeRange, setTimeRange] = useState<TimeRange>('30D');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(
    null
  );

  useEffect(() => {
    const paramTab = searchParams.get('tab') as DashboardTab | null;
    if (paramTab && ['overview', 'pipeline', 'analytics'].includes(paramTab)) {
      setActiveTab(paramTab);
    }
  }, [searchParams]);

  const handleTabChange = (tab: string) => {
    const next = tab as DashboardTab;
    setActiveTab(next);
    if (next === 'overview') {
      searchParams.delete('tab');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ tab: next }, { replace: true });
    }
  };

  const selectedCandidate = useMemo(
    () => candidates.find((c) => c.id === selectedCandidateId) ?? null,
    [candidates, selectedCandidateId]
  );

  const filteredCandidates = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return candidates.filter((c) => {
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.jobRole.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q));
      const matchesStatus =
        statusFilter === 'all' || c.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [candidates, searchTerm, statusFilter]);

  const metrics = useMemo(() => {
    const total = candidates.length;
    const byStatus = {
      New: candidates.filter((c) => c.status === 'New').length,
      Screened: candidates.filter((c) => c.status === 'Screened').length,
      Interviewed: candidates.filter((c) => c.status === 'Interviewed').length,
      Hired: candidates.filter((c) => c.status === 'Hired').length,
      Rejected: candidates.filter((c) => c.status === 'Rejected').length,
    };

    const active = byStatus.Screened + byStatus.Interviewed;
    const hireRate = total > 0 ? (byStatus.Hired / total) * 100 : 0;
    const avgFit =
      total > 0
        ? Math.round(
          candidates.reduce((sum, c) => sum + computeMatchScore(c), 0) / total
        )
        : 0;

    const progressed = candidates.filter(
      (c) => c.dateAdded && c.lastUpdated && c.status !== 'New'
    );
    const avgDays =
      progressed.length > 0
        ? progressed.reduce((acc, c) => {
          const diff = Math.abs(
            new Date(c.lastUpdated).getTime() -
            new Date(c.dateAdded).getTime()
          );
          return acc + Math.max(1, Math.round(diff / (1000 * 60 * 60 * 24)));
        }, 0) / progressed.length
        : 9.4;

    const donutData = STATUS_ORDER.map((status) => ({
      name: status,
      value: byStatus[status],
      color: getStatusStyle(status).hex,
    })).filter((d) => d.value > 0);

    const roleCounts = Object.entries(
      candidates.reduce((acc, c) => {
        acc[c.jobRole] = (acc[c.jobRole] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    )
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5);

    const recentActivity = [...candidates]
      .sort(
        (a, b) =>
          new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime()
      )
      .slice(0, 5);

    return {
      total,
      byStatus,
      active,
      hireRate,
      avgFit,
      avgDays,
      donutData,
      roleCounts,
      recentActivity,
    };
  }, [candidates]);

  const handleStatusChange = (id: string, status: Candidate['status']) => {
    const candidate = candidates.find((c) => c.id === id);
    updateCandidate(id, { status });
    toast({
      title: 'Stage updated',
      description: `${candidate?.name ?? 'Candidate'} moved to ${status}.`,
    });
  };

  const handleDelete = (candidate: Candidate) => {
    deleteCandidate(candidate.id);
    if (selectedCandidateId === candidate.id) {
      setSelectedCandidateId(null);
    }
    toast({
      title: 'Candidate removed',
      description: `${candidate.name} was deleted from the pipeline.`,
    });
  };

  const handleExport = () => {
    exportCandidatesToCSV(filteredCandidates);
    toast({
      title: 'CSV exported',
      description: `Exported ${filteredCandidates.length} candidate records.`,
    });
  };

  const velocityData = VELOCITY_SERIES[timeRange];

  return (
    <WorkspaceShell
      activeTab={activeTab}
      onTabChange={handleTabChange}
      onSelectCandidate={(c) => setSelectedCandidateId(c.id)}
      pageTitle="Pipeline Ledger"
      pageBadge="v22.0"
      showScrollTelemetry
      headerActions={
        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          className="h-8 rounded-md gap-1.5 text-xs hidden sm:inline-flex"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </Button>
      }
    >
      <div className="space-y-5">
        {/* Editorial Header & Mode Switcher */}
        <ScrollReveal variant="wipe" duration={520}>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-border/80">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground mb-1">
                RECRUITMENT OPERATIONS · EDITION 22
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                Executive{' '}
                <span className="font-serif italic font-normal text-signal">
                  Pipeline
                </span>{' '}
                Overview
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Mode Switcher */}
              <div className="inline-flex items-center p-1 rounded-lg bg-secondary/70 border border-border/80">
                {(
                  [
                    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
                    { id: 'pipeline', label: 'Pipeline', icon: Kanban },
                    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => handleTabChange(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all ${active
                          ? 'bg-card text-foreground shadow-xs border border-border/80'
                          : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Timeframe Switcher */}
              {activeTab === 'overview' && (
                <div className="inline-flex items-center p-1 rounded-lg bg-secondary/50 border border-border/80">
                  {(['7D', '30D', '90D', 'ALL'] as TimeRange[]).map((range) => (
                    <button
                      key={range}
                      onClick={() => setTimeRange(range)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-medium transition-all ${timeRange === range
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* Executive KPI Strip (Animated Count-Ups + Staggered Scroll Reveals) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <ScrollReveal variant="rise" delay={0}>
            <div className="v22-card-hover p-5 h-full flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  01 / Total Pipeline
                </span>
                <span className="inline-flex items-center text-[11px] font-mono text-[#15803D] dark:text-[#86EFAC] font-medium">
                  <ArrowUpRight className="w-3 h-3 mr-0.5" />
                  +18.4%
                </span>
              </div>
              <p className="font-serif text-4xl text-foreground mt-3 leading-none">
                <AnimatedNumber value={metrics.total} />
              </p>
              <div className="mt-4 space-y-2">
                <div className="flex h-1.5 rounded-full overflow-hidden bg-secondary">
                  {STATUS_ORDER.map((s) => {
                    const pct =
                      metrics.total > 0
                        ? (metrics.byStatus[s] / metrics.total) * 100
                        : 0;
                    return (
                      <div
                        key={s}
                        style={{ width: `${pct}%` }}
                        className={getStatusStyle(s).bar}
                        title={`${s}: ${metrics.byStatus[s]}`}
                      />
                    );
                  })}
                </div>
                <p className="text-xs text-muted-foreground">
                  {metrics.byStatus.New} newly enrolled dossiers
                </p>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="rise" delay={70}>
            <div className="v22-card-hover p-5 h-full flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  02 / Active Review
                </span>
                <span className="font-mono text-[11px] text-signal font-medium">
                  LIVE
                </span>
              </div>
              <p className="font-serif text-4xl text-foreground mt-3 leading-none">
                <AnimatedNumber value={metrics.active} />
              </p>
              <div className="mt-4 pt-2.5 border-t border-border/70 flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  <strong className="font-mono text-foreground">
                    {metrics.byStatus.Screened}
                  </strong>{' '}
                  screened
                </span>
                <span>
                  <strong className="font-mono text-foreground">
                    {metrics.byStatus.Interviewed}
                  </strong>{' '}
                  interviewed
                </span>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="rise" delay={140}>
            <div className="v22-card-hover p-5 h-full flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  03 / Hire Conversion
                </span>
                <span className="font-mono text-[11px] text-[#15803D] dark:text-[#86EFAC] font-medium">
                  {metrics.byStatus.Hired} hired
                </span>
              </div>
              <p className="font-serif text-4xl text-foreground mt-3 leading-none">
                <AnimatedNumber
                  value={metrics.hireRate}
                  decimals={1}
                  suffix="%"
                />
              </p>
              <div className="mt-4 pt-2.5 border-t border-border/70 flex items-center justify-between text-xs text-muted-foreground">
                <span>Avg fit index</span>
                <span className="font-mono font-semibold text-foreground">
                  {metrics.avgFit}%
                </span>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="rise" delay={210}>
            <div className="v22-card-hover p-5 h-full flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  04 / Cycle Velocity
                </span>
                <span className="font-mono text-[11px] text-[#15803D] dark:text-[#86EFAC] font-medium">
                  -2.1d
                </span>
              </div>
              <div className="flex items-baseline gap-1.5 mt-3">
                <p className="font-serif text-4xl text-foreground leading-none">
                  <AnimatedNumber value={metrics.avgDays} decimals={1} />
                </p>
                <span className="font-mono text-xs text-muted-foreground">
                  days avg
                </span>
              </div>
              <div className="mt-4 pt-2.5 border-t border-border/70 flex items-center justify-between text-xs text-muted-foreground">
                <span>Target SLA</span>
                <span className="font-mono text-foreground">14.0 days</span>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Row 1: Velocity AreaChart + Interactive Funnel */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <ScrollReveal variant="rise" className="lg:col-span-8">
                <div className="v22-card p-6 h-full">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        THROUGHPUT CURVE ({timeRange})
                      </p>
                      <h3 className="font-display font-bold text-base mt-0.5">
                        Pipeline Velocity & Screening Progression
                      </h3>
                    </div>
                    <div className="flex items-center gap-4 text-xs">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-0.5 bg-[#D94E28]" />
                        Applicants
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-0.5 bg-[#15803D]" />
                        Screened
                      </span>
                    </div>
                  </div>

                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={velocityData}
                        margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="OpsCRMSignal" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#D94E28" stopOpacity={0.22} />
                            <stop offset="95%" stopColor="#D94E28" stopOpacity={0.0} />
                          </linearGradient>
                          <linearGradient id="OpsCRMPine" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#15803D" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="#15803D" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="2 4"
                          vertical={false}
                          stroke="hsl(var(--border))"
                        />
                        <XAxis
                          dataKey="label"
                          tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--popover))',
                            borderColor: 'hsl(var(--border))',
                            borderRadius: '8px',
                            fontSize: '12px',
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="applicants"
                          name="Applicants"
                          stroke="#D94E28"
                          strokeWidth={2.2}
                          fill="url(#OpsCRMSignal)"
                        />
                        <Area
                          type="monotone"
                          dataKey="screened"
                          name="Screened"
                          stroke="#15803D"
                          strokeWidth={2}
                          fill="url(#OpsCRMPine)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal variant="rise" delay={90} className="lg:col-span-4">
                <div className="v22-card p-6 h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                          STAGE FILTER
                        </p>
                        <h3 className="font-display font-bold text-base mt-0.5">
                          Funnel Allocation
                        </h3>
                      </div>
                      {statusFilter !== 'all' && (
                        <button
                          onClick={() => setStatusFilter('all')}
                          className="font-mono text-[11px] text-signal hover:underline"
                        >
                          RESET
                        </button>
                      )}
                    </div>

                    <div className="space-y-3">
                      {STATUS_ORDER.map((stage, i) => {
                        const style = getStatusStyle(stage);
                        const count = metrics.byStatus[stage];
                        const pct =
                          metrics.total > 0
                            ? Math.round((count / metrics.total) * 100)
                            : 0;
                        const isSelected = statusFilter === stage;

                        return (
                          <button
                            key={stage}
                            onClick={() =>
                              setStatusFilter(isSelected ? 'all' : stage)
                            }
                            className={`w-full text-left p-2.5 rounded-lg border transition-colors ${isSelected
                                ? 'border-signal bg-signal-soft/50'
                                : 'border-transparent hover:bg-muted/60'
                              }`}
                          >
                            <div className="flex items-center justify-between text-xs mb-1.5">
                              <span className="flex items-center gap-2 font-medium">
                                <span
                                  className={`w-2 h-2 rounded-full ${style.dot}`}
                                />
                                {stage}
                              </span>
                              <span className="font-mono font-semibold tabular-nums">
                                {count}{' '}
                                <span className="text-muted-foreground font-normal">
                                  ({pct}%)
                                </span>
                              </span>
                            </div>
                            <AnimatedBarFill
                              percent={pct}
                              delay={i * 75}
                              color={style.hex}
                              trackClassName="h-1.5 rounded-full bg-secondary overflow-hidden"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            </div>

            {/* Row 2: Composition Donut + Top Roles + Activity Log */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <ScrollReveal variant="rise" delay={0} className="lg:col-span-4">
                <div className="v22-card p-6 h-full">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    PROPORTION
                  </p>
                  <h3 className="font-display font-bold text-base mt-0.5 mb-4">
                    Stage Composition
                  </h3>
                  <div className="h-[195px] relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={metrics.donutData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={56}
                          outerRadius={80}
                          paddingAngle={2}
                          stroke="none"
                        >
                          {metrics.donutData.map((entry, idx) => (
                            <Cell key={idx} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--popover))',
                            borderColor: 'hsl(var(--border))',
                            borderRadius: '8px',
                            fontSize: '12px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="font-serif text-3xl leading-none">
                        {metrics.total}
                      </span>
                      <span className="font-mono text-[10px] uppercase text-muted-foreground mt-1">
                        Records
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap justify-center gap-x-3 gap-y-1.5 mt-2">
                    {metrics.donutData.map((d) => (
                      <span
                        key={d.name}
                        className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: d.color }}
                        />
                        {d.name} ({d.value})
                      </span>
                    ))}
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal variant="rise" delay={80} className="lg:col-span-4">
                <div className="v22-card p-6 h-full">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    REQUISITION DEMAND
                  </p>
                  <h3 className="font-display font-bold text-base mt-0.5 mb-5">
                    Top Roles in Pipeline
                  </h3>
                  <div className="space-y-3.5">
                    {metrics.roleCounts.map(([role, count], idx) => {
                      const max = metrics.roleCounts[0]?.[1] || 1;
                      return (
                        <div key={role} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium truncate pr-2">
                              {role}
                            </span>
                            <span className="font-mono font-semibold text-foreground">
                              {count}
                            </span>
                          </div>
                          <AnimatedBarFill
                            percent={(count / max) * 100}
                            delay={idx * 70}
                            className={idx === 0 ? 'bg-signal' : 'bg-foreground/75'}
                            trackClassName="h-1.5 rounded-full bg-secondary overflow-hidden"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal variant="rise" delay={160} className="lg:col-span-4">
                <div className="v22-card p-6 h-full">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    AUDIT LOG
                  </p>
                  <h3 className="font-display font-bold text-base mt-0.5 mb-4">
                    Recent Updates
                  </h3>
                  <div className="divide-y divide-border/60">
                    {metrics.recentActivity.map((c) => {
                      const st = getStatusStyle(c.status);
                      return (
                        <button
                          key={c.id}
                          onClick={() => setSelectedCandidateId(c.id)}
                          className="w-full text-left flex items-center gap-3 py-2.5 first:pt-0 last:pb-0 hover:bg-muted/40 -mx-2 px-2 rounded-md transition-colors"
                        >
                          <div
                            className={`w-8 h-8 rounded-md ring-1 flex items-center justify-center font-mono font-semibold text-[11px] shrink-0 ${getAvatarTone(
                              c.name
                            )}`}
                          >
                            {getInitials(c.name)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold truncate">
                              {c.name}
                            </p>
                            <p className="text-[11px] text-muted-foreground truncate">
                              {c.jobRole} · {formatShortDate(c.lastUpdated)}
                            </p>
                          </div>
                          <span
                            className={`text-[10px] font-medium px-2 py-0.5 rounded-md border shrink-0 ${st.badge}`}
                          >
                            {c.status}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </ScrollReveal>
            </div>

            {/* Row 3: Scroll-Revealed Candidate Ledger Table */}
            <ScrollReveal variant="rise">
              <div className="v22-card overflow-hidden">
                <div className="p-5 border-b border-border/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-display font-bold text-base">
                        Candidate Roster
                      </h3>
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-secondary text-muted-foreground">
                        {filteredCandidates.length} / {candidates.length}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Select a row to open full dossier or switch stages inline.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                      <Input
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search name, role, skill..."
                        className="pl-9 h-9 rounded-lg text-xs"
                      />
                    </div>
                    <Link to="/candidate-enrollment">
                      <Button size="sm" className="h-9 rounded-lg gap-1.5 text-xs">
                        <UserPlus className="w-3.5 h-3.5" />
                        Enroll
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Stage Filter Strip */}
                <div className="px-5 py-2.5 border-b border-border/70 bg-secondary/30 flex items-center gap-1.5 overflow-x-auto v22-subtle-scroll">
                  <button
                    onClick={() => setStatusFilter('all')}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono transition-colors shrink-0 ${statusFilter === 'all'
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                      }`}
                  >
                    All ({candidates.length})
                  </button>
                  {STATUS_ORDER.map((s) => {
                    const st = getStatusStyle(s);
                    const active = statusFilter === s;
                    return (
                      <button
                        key={s}
                        onClick={() => setStatusFilter(s)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono transition-colors shrink-0 ${active
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                          }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-primary-foreground' : st.dot
                            }`}
                        />
                        {s} ({metrics.byStatus[s]})
                      </button>
                    );
                  })}
                </div>

                {filteredCandidates.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="hover:bg-transparent border-border/70 bg-muted/25">
                          <TableHead className="font-mono text-[10px] uppercase tracking-wider pl-5">
                            Candidate
                          </TableHead>
                          <TableHead className="font-mono text-[10px] uppercase tracking-wider">
                            Role & Experience
                          </TableHead>
                          <TableHead className="font-mono text-[10px] uppercase tracking-wider">
                            Fit Index
                          </TableHead>
                          <TableHead className="font-mono text-[10px] uppercase tracking-wider">
                            Stage
                          </TableHead>
                          <TableHead className="font-mono text-[10px] uppercase tracking-wider hidden md:table-cell">
                            Location
                          </TableHead>
                          <TableHead className="font-mono text-[10px] uppercase tracking-wider hidden lg:table-cell">
                            Updated
                          </TableHead>
                          <TableHead className="font-mono text-[10px] uppercase tracking-wider text-right pr-5">
                            Actions
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredCandidates.map((candidate) => {
                          const score = computeMatchScore(candidate);
                          const st = getStatusStyle(candidate.status);
                          return (
                            <TableRow
                              key={candidate.id}
                              onClick={() => setSelectedCandidateId(candidate.id)}
                              className="cursor-pointer border-border/60 hover:bg-muted/40 transition-colors group"
                            >
                              <TableCell className="pl-5 py-3.5 relative">
                                <span className="absolute left-0 top-1 bottom-1 w-[2px] bg-signal opacity-0 group-hover:opacity-100 transition-opacity" />
                                <div className="flex items-center gap-3">
                                  <div
                                    className={`w-8 h-8 rounded-md ring-1 flex items-center justify-center font-mono font-semibold text-[11px] shrink-0 ${getAvatarTone(
                                      candidate.name
                                    )}`}
                                  >
                                    {getInitials(candidate.name)}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-semibold text-sm text-foreground truncate">
                                      {candidate.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground truncate">
                                      {candidate.email}
                                    </p>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <p className="text-sm font-medium text-foreground">
                                  {candidate.jobRole}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {candidate.workExperience || 'N/A'}
                                </p>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <div className="w-12 h-1.5 rounded-full bg-secondary overflow-hidden hidden sm:block">
                                    <div
                                      className="h-full rounded-full bg-signal"
                                      style={{ width: `${score}%` }}
                                    />
                                  </div>
                                  <span className="font-mono text-xs font-semibold tabular-nums">
                                    {score}%
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell onClick={(e) => e.stopPropagation()}>
                                <Select
                                  value={candidate.status}
                                  onValueChange={(val) =>
                                    handleStatusChange(
                                      candidate.id,
                                      val as Candidate['status']
                                    )
                                  }
                                >
                                  <SelectTrigger
                                    className={`h-7 w-[128px] rounded-md text-xs font-medium border px-2.5 ${st.badge}`}
                                  >
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {STATUS_ORDER.map((s) => {
                                      const opt = getStatusStyle(s);
                                      return (
                                        <SelectItem key={s} value={s} className="text-xs">
                                          <span className="flex items-center gap-2">
                                            <span
                                              className={`w-1.5 h-1.5 rounded-full ${opt.dot}`}
                                            />
                                            {s}
                                          </span>
                                        </SelectItem>
                                      );
                                    })}
                                  </SelectContent>
                                </Select>
                              </TableCell>
                              <TableCell className="text-xs text-muted-foreground hidden md:table-cell">
                                {candidate.location || 'Remote'}
                              </TableCell>
                              <TableCell className="text-xs font-mono text-muted-foreground hidden lg:table-cell">
                                {formatShortDate(candidate.lastUpdated)}
                              </TableCell>
                              <TableCell
                                className="text-right pr-5"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="inline-flex items-center gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 rounded-md text-muted-foreground hover:text-foreground"
                                    onClick={() =>
                                      setSelectedCandidateId(candidate.id)
                                    }
                                    title="Inspect profile"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 rounded-md text-muted-foreground hover:text-destructive"
                                    onClick={() => handleDelete(candidate)}
                                    title="Delete candidate"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="py-16 px-4 text-center">
                    <h4 className="font-display font-semibold text-base mb-1">
                      No matching records
                    </h4>
                    <p className="text-xs text-muted-foreground max-w-sm mx-auto mb-4">
                      Adjust your filter criteria or restore sample candidates.
                    </p>
                    <div className="flex items-center justify-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-lg"
                        onClick={() => {
                          setSearchTerm('');
                          setStatusFilter('all');
                        }}
                      >
                        Clear Filters
                      </Button>
                      {candidates.length === 0 && (
                        <Button
                          size="sm"
                          className="rounded-lg gap-1.5"
                          onClick={() => {
                            resetSampleCandidates();
                            toast({
                              title: 'Sample pipeline restored',
                              description: 'Loaded 10 demo candidate profiles.',
                            });
                          }}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Restore Demo Data
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </ScrollReveal>
          </div>
        )}

        {/* TAB 2: PIPELINE KANBAN */}
        {activeTab === 'pipeline' && (
          <PipelineKanban
            candidates={filteredCandidates}
            onMoveStatus={handleStatusChange}
            onSelectCandidate={(c) => setSelectedCandidateId(c.id)}
          />
        )}

        {/* TAB 3: ANALYTICS DEEP-DIVE */}
        {activeTab === 'analytics' && (
          <AnalyticsDeepDive candidates={candidates} />
        )}
      </div>

      {/* Slide-Over Dossier */}
      <CandidateDetailSheet
        candidate={selectedCandidate}
        open={Boolean(selectedCandidate)}
        onOpenChange={(open) => {
          if (!open) setSelectedCandidateId(null);
        }}
        canEdit
      />
    </WorkspaceShell>
  );
};

export default AdminDashboard;

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { useCandidate } from '@/contexts/CandidateContext';
import { useAuth } from '@/contexts/AuthContext';
import {
  AnimatedBarFill,
  AnimatedNumber,
  ScrollParallax,
  ScrollReveal,
  ScrollTiltStage,
} from '@/components/motion/ScrollChoreography';
import {
  STATUS_ORDER,
  computeMatchScore,
  getAvatarTone,
  getInitials,
  getStatusStyle,
} from '@/lib/candidateUtils';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Command,
  MapPin,
  SlidersHorizontal,
} from 'lucide-react';

const CHAPTERS = [
  {
    index: '01',
    eyebrow: 'STRUCTURED INTAKE',
    title: 'Every dossier standardized from day one.',
    body: 'Capture role alignment, skill tags, sourcing channel, and recruiter notes into one crisp record. No scattered spreadsheets or missing interview context.',
    bullets: [
      'Instant skill indexing & deterministic fit scoring',
      'One-click dossier export & contact copy',
      'Live card preview during candidate enrollment',
    ],
  },
  {
    index: '02',
    eyebrow: 'STAGE CHOREOGRAPHY',
    title: 'Move candidates across five stages without friction.',
    body: 'Switch effortlessly between a dense inline-editable roster and a drag-and-drop pipeline board. Every move recalculates stage health in real time.',
    bullets: [
      'Drag-and-drop Kanban columns with instant counters',
      'Inline table status switching & slide-over notes',
      'Keyboard-first navigation via ⌘K command launcher',
    ],
  },
  {
    index: '03',
    eyebrow: 'PIPELINE TELEMETRY',
    title: 'Executive reporting that reads like an editorial ledger.',
    body: 'Inspect intake velocity, funnel conversion bottlenecks, top in-demand skills, and regional talent clusters—always derived directly from live records.',
    bullets: [
      'Timeframe-switched throughput & funnel charts',
      'Automated cycle-time & offer conversion metrics',
      'Clean CSV exports ready for leadership reviews',
    ],
  },
];

const Index = () => {
  const { candidates } = useCandidate();
  const { isAuthenticated } = useAuth();
  const [previewStage, setPreviewStage] = useState<string>('All');
  const [activeChapter, setActiveChapter] = useState(0);
  const chapterRefs = useRef<Array<HTMLDivElement | null>>([]);

  // Observe which scrollytelling chapter is currently in the middle of the viewport
  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    chapterRefs.current.forEach((el, idx) => {
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveChapter(idx);
          }
        },
        {
          rootMargin: '-38% 0px -42% 0px',
          threshold: 0.01,
        }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const stats = useMemo(() => {
    const total = candidates.length;
    const hired = candidates.filter((c) => c.status === 'Hired').length;
    const active = candidates.filter(
      (c) => c.status === 'Screened' || c.status === 'Interviewed'
    ).length;
    const conversion = total > 0 ? (hired / total) * 100 : 0;

    const roles = Object.entries(
      candidates.reduce((acc, c) => {
        acc[c.jobRole] = (acc[c.jobRole] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    ).sort(([, a], [, b]) => b - a);

    return { total, hired, active, conversion, roles };
  }, [candidates]);

  const previewRows = useMemo(() => {
    const base =
      previewStage === 'All'
        ? candidates
        : candidates.filter((c) => c.status === previewStage);
    return base.slice(0, 5);
  }, [candidates, previewStage]);

  const featuredCandidate = candidates[1] || candidates[0];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col overflow-x-clip">
      <Navbar />

      {/* 1. EDITORIAL ASYMMETRIC HERO */}
      <section className="relative border-b border-border/80">
        <div className="absolute inset-0 v22-grid-bg opacity-40 pointer-events-none [mask-image:linear-gradient(to_bottom,black_15%,transparent_85%)]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
            {/* Left Editorial Headline */}
            <div className="lg:col-span-8 space-y-6">
              <ScrollReveal variant="wipe" duration={600}>
                <div className="inline-flex items-center gap-3 text-xs font-mono uppercase tracking-[0.14em] text-muted-foreground">
                  <span className="w-6 h-[2px] bg-signal" />
                  <span>Release 22.0 — Recruitment Ledger</span>
                </div>
              </ScrollReveal>

              <ScrollReveal variant="wipe" delay={90} duration={760}>
                <h1 className="font-display text-5xl sm:text-6xl lg:text-[4.4rem] font-bold tracking-[-0.035em] leading-[0.98] text-foreground">
                  The CRM built for{' '}
                  <span className="font-serif italic font-normal text-signal tracking-normal">
                    deliberate
                  </span>{' '}
                  hiring teams.
                </h1>
              </ScrollReveal>

              <ScrollReveal variant="rise" delay={180} duration={700}>
                <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
                  OpsCRM replaces cluttered recruiting tabs with a single architectural workspace:
                  structured candidate dossiers, drag-and-drop stage boards, and live pipeline
                  analytics built for speed.
                </p>
              </ScrollReveal>

              <ScrollReveal variant="rise" delay={260} duration={700}>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link to={isAuthenticated ? '/admin-dashboard' : '/admin-login'}>
                    <Button
                      size="lg"
                      className="h-11 px-6 rounded-lg text-sm font-medium gap-2"
                    >
                      Dashboard
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Link to="/candidate-page">
                    <Button
                      size="lg"
                      variant="outline"
                      className="h-11 px-6 rounded-lg text-sm font-medium bg-card"
                    >
                      Browse Directory
                    </Button>
                  </Link>
                  <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground ml-2">
                    <Command className="w-3.5 h-3.5" />K command palette inside
                  </span>
                </div>
              </ScrollReveal>
            </div>

            {/* Right Marginalia Spec Sheet */}
            <div className="lg:col-span-4">
              <ScrollReveal variant="left" delay={240} duration={750}>
                <div className="border-t-2 border-foreground pt-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between font-mono text-muted-foreground">
                    <span>WORKSPACE TELEMETRY</span>
                    <span className="text-signal font-semibold">ACTIVE</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-1">
                    <div>
                      <p className="font-serif text-3xl text-foreground leading-none">
                        <AnimatedNumber value={stats.total} />
                      </p>
                      <p className="text-muted-foreground mt-1">
                        Indexed profiles
                      </p>
                    </div>
                    <div>
                      <p className="font-serif text-3xl text-foreground leading-none">
                        <AnimatedNumber
                          value={stats.conversion}
                          decimals={1}
                          suffix="%"
                        />
                      </p>
                      <p className="text-muted-foreground mt-1">
                        Hire conversion
                      </p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-border/80 flex items-center justify-between text-muted-foreground">
                    <span>Interactive Kanban + Recharts</span>
                    <span className="font-mono">v22.0</span>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>

          {/* 2. SCROLL-SCRUBBED 3D UNFOLDING WORKSPACE STAGE */}
          <div className="mt-14 lg:mt-20 relative">
            <ScrollTiltStage maxTilt={11}>
              <div className="v22-card overflow-hidden border-border shadow-[0_24px_70px_-24px_rgba(20,20,19,0.22)] dark:shadow-[0_28px_80px_-20px_rgba(0,0,0,0.8)]">
                {/* Crisp Architectural Header Bar (Zero macOS traffic lights) */}
                <div className="px-4 sm:px-6 py-3 border-b border-border/90 bg-secondary/40 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground">
                      OpsCRM
                    </span>
                    <span className="hidden sm:inline text-border">|</span>
                    <span className="hidden sm:inline text-xs text-muted-foreground">
                      Live preview synced to workspace store
                    </span>
                  </div>
                  <div className="flex items-center gap-1 overflow-x-auto">
                    {['All', 'New', 'Screened', 'Interviewed', 'Hired'].map(
                      (stage) => (
                        <button
                          key={stage}
                          onClick={() => setPreviewStage(stage)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-colors ${previewStage === stage
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                            }`}
                        >
                          {stage}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Live Interactive Preview Content */}
                <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border/80 bg-card">
                  {/* Left: Stage Distribution Ledger */}
                  <div className="lg:col-span-4 p-5 sm:p-6 space-y-5">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        FUNNEL DISTRIBUTION
                      </p>
                      <p className="font-display text-lg font-bold mt-1">
                        Stage Allocation
                      </p>
                    </div>

                    <div className="space-y-3.5">
                      {STATUS_ORDER.map((stage, i) => {
                        const count = candidates.filter(
                          (c) => c.status === stage
                        ).length;
                        const pct =
                          stats.total > 0
                            ? Math.round((count / stats.total) * 100)
                            : 0;
                        const st = getStatusStyle(stage);
                        return (
                          <div key={stage} className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="flex items-center gap-2 font-medium">
                                <span
                                  className={`w-2 h-2 rounded-full ${st.dot}`}
                                />
                                {stage}
                              </span>
                              <span className="font-mono text-muted-foreground tabular-nums">
                                {count} · {pct}%
                              </span>
                            </div>
                            <AnimatedBarFill
                              percent={pct}
                              delay={i * 70}
                              color={st.hex}
                              trackClassName="h-1.5 rounded-full bg-secondary overflow-hidden"
                            />
                          </div>
                        );
                      })}
                    </div>

                    <div className="pt-3 border-t border-border/80 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        Active pipeline
                      </span>
                      <span className="font-mono font-semibold text-foreground">
                        {stats.active} in review
                      </span>
                    </div>
                  </div>

                  {/* Right: Live Candidate Ledger */}
                  <div className="lg:col-span-8 divide-y divide-border/70">
                    <div className="px-5 py-3 bg-muted/30 grid grid-cols-12 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                      <span className="col-span-5">Candidate</span>
                      <span className="col-span-3 hidden sm:block">Role</span>
                      <span className="col-span-2 text-right">Fit</span>
                      <span className="col-span-5 sm:col-span-2 text-right">
                        Stage
                      </span>
                    </div>

                    {previewRows.map((c) => {
                      const st = getStatusStyle(c.status);
                      return (
                        <div
                          key={c.id}
                          className="px-5 py-3.5 grid grid-cols-12 items-center gap-2 hover:bg-muted/35 transition-colors"
                        >
                          <div className="col-span-7 sm:col-span-5 flex items-center gap-3 min-w-0">
                            <div
                              className={`w-8 h-8 rounded-md ring-1 flex items-center justify-center font-mono font-semibold text-[11px] shrink-0 ${getAvatarTone(
                                c.name
                              )}`}
                            >
                              {getInitials(c.name)}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold truncate">
                                {c.name}
                              </p>
                              <p className="text-[11px] text-muted-foreground truncate">
                                {c.location}
                              </p>
                            </div>
                          </div>
                          <div className="col-span-3 hidden sm:block min-w-0">
                            <p className="text-xs font-medium truncate">
                              {c.jobRole}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {c.workExperience}
                            </p>
                          </div>
                          <div className="col-span-2 hidden sm:block text-right font-mono text-xs font-semibold">
                            {computeMatchScore(c)}%
                          </div>
                          <div className="col-span-5 sm:col-span-2 flex justify-end">
                            <span
                              className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-md border ${st.badge}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${st.dot}`}
                              />
                              {c.status}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </ScrollTiltStage>
          </div>
        </div>
      </section>

      {/* 3. SCROLL-LINKED HORIZONTAL KINETIC ROLE STRIP */}
      <section className="border-b border-border/80 bg-card/70 py-5 overflow-hidden select-none">
        <ScrollParallax axis="x" range={[-90, 90]}>
          <div className="flex items-center gap-8 whitespace-nowrap px-6">
            {[...stats.roles, ...stats.roles, ...stats.roles].map(
              ([role, count], idx) => (
                <div
                  key={`${role}-${idx}`}
                  className="inline-flex items-center gap-3 text-sm"
                >
                  <span className="font-mono text-[11px] text-signal">
                    {String((idx % stats.roles.length) + 1).padStart(2, '0')}
                  </span>
                  <span className="font-display font-semibold text-foreground">
                    {role}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    ({count})
                  </span>
                  <span className="text-border ml-4">/</span>
                </div>
              )
            )}
          </div>
        </ScrollParallax>
      </section>

      {/* 4. STICKY 3-CHAPTER SCROLLYTELLING WALKTHROUGH */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 w-full">
        <ScrollReveal variant="rise" className="mb-14 lg:mb-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border/80 pb-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-signal mb-2">
                HOW OpsCRM WORKS
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
                Scroll through the{' '}
                <span className="font-serif italic font-normal">workflow</span>.
              </h2>
            </div>
            <p className="text-sm text-muted-foreground max-w-sm">
              Each chapter below updates the live workspace module on the right as
              you scroll.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: 3 Scroll Chapters */}
          <div className="lg:col-span-5 space-y-6 lg:space-y-24 lg:py-8">
            {CHAPTERS.map((ch, idx) => {
              const isActive = activeChapter === idx;
              return (
                <div
                  key={ch.index}
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  onClick={() => setActiveChapter(idx)}
                  className={`cursor-pointer pl-6 border-l-2 transition-all duration-500 py-2 ${isActive
                    ? 'border-signal opacity-100'
                    : 'border-border/80 opacity-45 hover:opacity-80'
                    }`}
                >
                  <div className="flex items-center gap-3 font-mono text-xs mb-2.5">
                    <span
                      className={
                        isActive ? 'text-signal font-semibold' : 'text-muted-foreground'
                      }
                    >
                      {ch.index}
                    </span>
                    <span className="text-muted-foreground tracking-wider">
                      {ch.eyebrow}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mb-3">
                    {ch.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                    {ch.body}
                  </p>
                  <ul className="space-y-2">
                    {ch.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2.5 text-xs text-foreground/85"
                      >
                        <Check className="w-3.5 h-3.5 text-signal shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* Right Column: Sticky Morphing Live Canvas */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <div className="v22-card overflow-hidden">
              {/* Chapter Progress Bar */}
              <div className="px-5 py-3.5 border-b border-border/80 bg-secondary/40 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-signal">
                    {CHAPTERS[activeChapter].index}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-wider text-foreground">
                    {CHAPTERS[activeChapter].eyebrow}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {CHAPTERS.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveChapter(i)}
                      aria-label={`Chapter ${i + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-300 ${activeChapter === i
                        ? 'w-7 bg-signal'
                        : 'w-2 bg-border hover:bg-muted-foreground/50'
                        }`}
                    />
                  ))}
                </div>
              </div>

              {/* Morphing Viewport */}
              <div className="p-6 sm:p-8 min-h-[380px] bg-card relative">
                {/* Chapter 01 Visual: Live Candidate Dossier */}
                {activeChapter === 0 && featuredCandidate && (
                  <div className="space-y-6 animate-v22-in">
                    <div className="flex items-start justify-between gap-4 pb-5 border-b border-border/70">
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-14 h-14 rounded-xl ring-1 flex items-center justify-center font-mono font-bold text-base ${getAvatarTone(
                            featuredCandidate.name
                          )}`}
                        >
                          {getInitials(featuredCandidate.name)}
                        </div>
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                            DOSSIER #{featuredCandidate.id.padStart(4, '0')}
                          </p>
                          <h4 className="font-display text-xl font-bold mt-0.5">
                            {featuredCandidate.name}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {featuredCandidate.jobRole} ·{' '}
                            {featuredCandidate.workExperience}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-serif text-3xl text-signal leading-none">
                          {computeMatchScore(featuredCandidate)}%
                        </p>
                        <p className="font-mono text-[10px] uppercase text-muted-foreground mt-1">
                          FIT INDEX
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-lg bg-muted/50 border border-border/70">
                        <p className="font-mono text-[10px] text-muted-foreground uppercase">
                          Location
                        </p>
                        <p className="font-medium mt-1 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-signal" />
                          {featuredCandidate.location}
                        </p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/50 border border-border/70">
                        <p className="font-mono text-[10px] text-muted-foreground uppercase">
                          Sourcing Channel
                        </p>
                        <p className="font-medium mt-1">
                          {featuredCandidate.source || 'Referral'}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        INDEXED COMPETENCIES
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {featuredCandidate.skills.map((skill) => (
                          <span
                            key={skill}
                            className="text-xs px-2.5 py-1 rounded-md bg-secondary text-foreground font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-lg border-l-2 border-signal bg-muted/40 text-xs text-muted-foreground leading-relaxed">
                      “{featuredCandidate.notes}”
                    </div>
                  </div>
                )}

                {/* Chapter 02 Visual: Mini Kanban Stage Board */}
                {activeChapter === 1 && (
                  <div className="space-y-4 animate-v22-in">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="font-mono uppercase tracking-wider">
                        ACTIVE STAGE COLUMNS
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono">
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        Drag or quick-advance
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {(['New', 'Screened', 'Interviewed'] as const).map(
                        (stage) => {
                          const st = getStatusStyle(stage);
                          const items = candidates
                            .filter((c) => c.status === stage)
                            .slice(0, 3);
                          return (
                            <div
                              key={stage}
                              className={`rounded-lg border border-border/80 border-t-2 ${st.columnAccent} bg-muted/35 p-2.5 space-y-2`}
                            >
                              <div className="flex items-center justify-between px-1">
                                <span className="text-xs font-semibold">
                                  {stage}
                                </span>
                                <span className="font-mono text-[11px] text-muted-foreground">
                                  {
                                    candidates.filter((c) => c.status === stage)
                                      .length
                                  }
                                </span>
                              </div>
                              {items.map((item) => (
                                <div
                                  key={item.id}
                                  className="p-2.5 rounded-md bg-card border border-border/80 space-y-1"
                                >
                                  <p className="text-xs font-semibold truncate">
                                    {item.name}
                                  </p>
                                  <p className="text-[11px] text-muted-foreground truncate">
                                    {item.jobRole}
                                  </p>
                                  <div className="flex items-center justify-between pt-1">
                                    <span className="text-[10px] font-mono text-muted-foreground">
                                      {item.workExperience}
                                    </span>
                                    <span className="text-[10px] font-mono font-semibold text-signal">
                                      {computeMatchScore(item)}%
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>
                )}

                {/* Chapter 03 Visual: Pipeline Telemetry Ledger */}
                {activeChapter === 2 && (
                  <div className="space-y-6 animate-v22-in">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-3.5 rounded-lg bg-muted/40 border border-border/80">
                        <p className="font-mono text-[10px] uppercase text-muted-foreground">
                          Pipeline
                        </p>
                        <p className="font-serif text-3xl mt-1">{stats.total}</p>
                      </div>
                      <div className="p-3.5 rounded-lg bg-muted/40 border border-border/80">
                        <p className="font-mono text-[10px] uppercase text-muted-foreground">
                          Offers Hired
                        </p>
                        <p className="font-serif text-3xl text-[#15803D] dark:text-[#86EFAC] mt-1">
                          {stats.hired}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-lg bg-muted/40 border border-border/80">
                        <p className="font-mono text-[10px] uppercase text-muted-foreground">
                          Conversion
                        </p>
                        <p className="font-serif text-3xl text-signal mt-1">
                          {stats.conversion.toFixed(0)}%
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        TOP ROLE DEMAND
                      </p>
                      {stats.roles.slice(0, 5).map(([role, count], idx) => {
                        const max = stats.roles[0]?.[1] || 1;
                        return (
                          <div key={role} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium">{role}</span>
                              <span className="font-mono text-muted-foreground">
                                {count} candidate{count === 1 ? '' : 's'}
                              </span>
                            </div>
                            <AnimatedBarFill
                              percent={(count / max) * 100}
                              delay={idx * 60}
                              className={idx === 0 ? 'bg-signal' : 'bg-foreground/75'}
                              trackClassName="h-1.5 rounded-full bg-secondary overflow-hidden"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. SWISS ARCHITECTURAL METRICS BAND */}
      <section className="border-y border-border/80 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border/80">
            {[
              {
                label: 'Active Dossiers',
                value: stats.total,
                decimals: 0,
                suffix: '',
                note: 'Synced in local workspace',
              },
              {
                label: 'In Evaluation',
                value: stats.active,
                decimals: 0,
                suffix: '',
                note: 'Screened & interviewed',
              },
              {
                label: 'Offer Conversion',
                value: stats.conversion,
                decimals: 1,
                suffix: '%',
                note: 'Pipeline to hired ratio',
              },
              {
                label: 'Pipeline Stages',
                value: 5,
                decimals: 0,
                suffix: '',
                note: 'Drag-and-drop board',
              },
            ].map((item, idx) => (
              <ScrollReveal
                key={item.label}
                variant="rise"
                delay={idx * 80}
                className="p-6 sm:p-8 lg:p-10"
              >
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  {item.label}
                </p>
                <p className="font-serif text-4xl sm:text-5xl text-foreground mt-3 leading-none">
                  <AnimatedNumber
                    value={item.value}
                    decimals={item.decimals}
                    suffix={item.suffix}
                  />
                </p>
                <p className="text-xs text-muted-foreground mt-3">{item.note}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CLOSING EDITORIAL CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 w-full">
        <ScrollReveal variant="scale">
          <div className="rounded-2xl border border-border bg-primary text-primary-foreground p-8 sm:p-12 lg:p-16 relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-8 space-y-4">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-primary-foreground/65">
                  DASHBOARD V22 · READY TO EXPLORE
                </p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.05]">
                  Step into the{' '}
                  <span className="font-serif italic font-normal text-[#FF8A65] dark:text-signal">
                    command
                  </span>{' '}
                  workspace.
                </h2>
                <p className="text-sm sm:text-base text-primary-foreground/75 max-w-xl">
                  Sign in with one-click demo access to test scroll-driven telemetry,
                  drag-and-drop stage boards, and full candidate dossiers.
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
                <Link to={isAuthenticated ? '/admin-dashboard' : '/admin-login'}>
                  <Button
                    size="lg"
                    variant="secondary"
                    className="h-11 px-6 rounded-lg font-medium gap-2"
                  >
                    Launch Workspace
                    <ArrowUpRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Index;

import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Candidate } from '@/contexts/CandidateContext';
import {
  AnimatedBarFill,
  ScrollReveal,
} from '@/components/motion/ScrollChoreography';

interface AnalyticsDeepDiveProps {
  candidates: Candidate[];
}

const EDITORIAL_BARS = [
  '#D94E28',
  '#1C1917',
  '#15803D',
  '#2563EB',
  '#C26A1B',
  '#71717A',
];

export function AnalyticsDeepDive({ candidates }: AnalyticsDeepDiveProps) {
  const analytics = useMemo(() => {
    const roleMap: Record<string, number> = {};
    const expMap: Record<string, number> = {};
    const skillMap: Record<string, number> = {};
    const locationMap: Record<string, number> = {};
    const sourceMap: Record<string, number> = {};

    candidates.forEach((c) => {
      const role = c.jobRole || 'Unassigned';
      roleMap[role] = (roleMap[role] || 0) + 1;

      const exp = c.workExperience || 'Unknown';
      expMap[exp] = (expMap[exp] || 0) + 1;

      const loc = c.location?.split(',')[1]?.trim() || c.location || 'Remote';
      locationMap[loc] = (locationMap[loc] || 0) + 1;

      const src = c.source || 'Direct';
      sourceMap[src] = (sourceMap[src] || 0) + 1;

      c.skills.forEach((s) => {
        skillMap[s] = (skillMap[s] || 0) + 1;
      });
    });

    const roles = Object.entries(roleMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);

    const experience = Object.entries(expMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const skills = Object.entries(skillMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const locations = Object.entries(locationMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const sources = Object.entries(sourceMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    return { roles, experience, skills, locations, sources };
  }, [candidates]);

  const maxSkillCount = analytics.skills[0]?.count || 1;
  const maxLocationCount = analytics.locations[0]?.count || 1;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ScrollReveal variant="rise" className="lg:col-span-7">
          <div className="v22-card p-6 h-full">
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  ROLE VOLUME
                </p>
                <h3 className="font-display font-bold text-base mt-0.5">
                  Talent Pool by Job Role
                </h3>
              </div>
              <span className="font-mono text-xs text-muted-foreground">
                {analytics.roles.length} roles
              </span>
            </div>
            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.roles}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="2 4"
                    horizontal={false}
                    stroke="hsl(var(--border))"
                  />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={130}
                    tick={{ fontSize: 11, fill: 'hsl(var(--foreground))' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'hsl(var(--muted) / 0.5)' }}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--popover))',
                      borderColor: 'hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={18}>
                    {analytics.roles.map((_, index) => (
                      <Cell
                        key={index}
                        fill={EDITORIAL_BARS[index % EDITORIAL_BARS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal variant="rise" delay={90} className="lg:col-span-5">
          <div className="v22-card p-6 h-full">
            <div className="mb-5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                TENURE BREAKDOWN
              </p>
              <h3 className="font-display font-bold text-base mt-0.5">
                Experience Seniority Mix
              </h3>
            </div>
            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.experience}
                  margin={{ top: 8, right: 8, left: -16, bottom: 8 }}
                >
                  <CartesianGrid
                    strokeDasharray="2 4"
                    vertical={false}
                    stroke="hsl(var(--border))"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'hsl(var(--muted) / 0.5)' }}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--popover))',
                      borderColor: 'hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="#D94E28"
                    radius={[4, 4, 0, 0]}
                    barSize={30}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Bottom Grid: Skills + Geography & Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ScrollReveal variant="rise" className="lg:col-span-6">
          <div className="v22-card p-6 h-full">
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              SKILL MATRIX
            </p>
            <h3 className="font-display font-bold text-base mt-0.5 mb-5">
              Most Represented Competencies
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {analytics.skills.map((skill, idx) => (
                <div
                  key={skill.name}
                  className="p-3 rounded-lg bg-muted/40 border border-border/70 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium truncate">{skill.name}</span>
                    <span className="font-mono font-semibold text-foreground">
                      {skill.count}
                    </span>
                  </div>
                  <AnimatedBarFill
                    percent={(skill.count / maxSkillCount) * 100}
                    delay={idx * 45}
                    color={EDITORIAL_BARS[idx % EDITORIAL_BARS.length]}
                    trackClassName="h-1.5 w-full rounded-full bg-secondary overflow-hidden"
                  />
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal variant="rise" delay={90} className="lg:col-span-6">
          <div className="v22-card p-6 h-full space-y-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                REGIONAL CLUSTERS
              </p>
              <h3 className="font-display font-bold text-base mt-0.5 mb-4">
                Geographic Distribution
              </h3>
              <div className="space-y-3">
                {analytics.locations.map((loc, idx) => (
                  <div key={loc.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium">{loc.name}</span>
                      <span className="font-mono text-muted-foreground">
                        {loc.count}
                      </span>
                    </div>
                    <AnimatedBarFill
                      percent={(loc.count / maxLocationCount) * 100}
                      delay={idx * 60}
                      color="#15803D"
                      trackClassName="h-1.5 rounded-full bg-secondary overflow-hidden"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-border/70">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-3">
                Sourcing Attribution
              </p>
              <div className="flex flex-wrap gap-2">
                {analytics.sources.map((src) => (
                  <div
                    key={src.name}
                    className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-secondary/70 border border-border/80 text-xs"
                  >
                    <span className="font-medium">{src.name}</span>
                    <span className="font-mono font-semibold text-signal">
                      {src.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
}

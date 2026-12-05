import { useState, useMemo } from 'react';
import Navbar from '@/components/Navbar';
import { WorkspaceShell } from '@/components/WorkspaceShell';
import { CandidateDetailSheet } from '@/components/CandidateDetailSheet';
import { ScrollReveal } from '@/components/motion/ScrollChoreography';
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
import { useAuth } from '@/contexts/AuthContext';
import { Candidate, useCandidate } from '@/contexts/CandidateContext';
import { useToast } from '@/hooks/use-toast';
import {
  computeMatchScore,
  downloadCandidateProfile,
  exportCandidatesToCSV,
  formatShortDate,
  getAvatarTone,
  getInitials,
  getStatusStyle,
} from '@/lib/candidateUtils';
import {
  Briefcase,
  Download,
  Eye,
  FilterX,
  GraduationCap,
  Grid3X3,
  List,
  Mail,
  MapPin,
  Search,
  Users,
} from 'lucide-react';

const CandidatePage = () => {
  const { candidates } = useCandidate();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [jobRoleFilter, setJobRoleFilter] = useState('all');
  const [experienceFilter, setExperienceFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(
    null
  );

  const selectedCandidate = useMemo(
    () => candidates.find((c) => c.id === selectedCandidateId) ?? null,
    [candidates, selectedCandidateId]
  );

  const uniqueJobRoles = useMemo(
    () => [...new Set(candidates.map((c) => c.jobRole).filter(Boolean))],
    [candidates]
  );
  const uniqueExperience = useMemo(
    () => [...new Set(candidates.map((c) => c.workExperience).filter(Boolean))],
    [candidates]
  );
  const uniqueStatuses = useMemo(
    () => [...new Set(candidates.map((c) => c.status))],
    [candidates]
  );
  const uniqueLocations = useMemo(
    () => [
      ...new Set(
        candidates
          .map((c) => c.location?.split(',')[1]?.trim() || c.location)
          .filter(Boolean)
      ),
    ],
    [candidates]
  );

  const filteredCandidates = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return candidates.filter((c) => {
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.jobRole.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q));

      const matchesRole =
        jobRoleFilter === 'all' || c.jobRole === jobRoleFilter;
      const matchesExp =
        experienceFilter === 'all' || c.workExperience === experienceFilter;
      const matchesStatus =
        statusFilter === 'all' || c.status === statusFilter;
      const matchesLoc =
        locationFilter === 'all' || c.location.includes(locationFilter);

      return (
        matchesSearch &&
        matchesRole &&
        matchesExp &&
        matchesStatus &&
        matchesLoc
      );
    });
  }, [
    candidates,
    searchTerm,
    jobRoleFilter,
    experienceFilter,
    statusFilter,
    locationFilter,
  ]);

  const hasFilters =
    Boolean(searchTerm) ||
    jobRoleFilter !== 'all' ||
    experienceFilter !== 'all' ||
    statusFilter !== 'all' ||
    locationFilter !== 'all';

  const clearFilters = () => {
    setSearchTerm('');
    setJobRoleFilter('all');
    setExperienceFilter('all');
    setStatusFilter('all');
    setLocationFilter('all');
  };

  const handleDownloadDossier = (e: React.MouseEvent, candidate: Candidate) => {
    e.stopPropagation();
    downloadCandidateProfile(candidate);
    toast({
      title: 'Dossier downloaded',
      description: `Saved summary for ${candidate.name}.`,
    });
  };

  const directoryContent = (
    <div className="space-y-6">
      {/* Header */}
      <ScrollReveal variant="wipe" duration={560}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-border/80">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground mb-1">
              TALENT INDEX · {filteredCandidates.length} OF {candidates.length} PROFILES
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Candidate{' '}
              <span className="font-serif italic font-normal text-signal">
                Directory
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-md text-xs gap-1.5"
              onClick={() => {
                exportCandidatesToCSV(filteredCandidates);
                toast({
                  title: 'Directory exported',
                  description: `Exported ${filteredCandidates.length} profiles to CSV.`,
                });
              }}
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </Button>
            <div className="inline-flex items-center p-0.5 rounded-md bg-secondary/70 border border-border/80">
              <button
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Grid3X3 className="w-3.5 h-3.5" />
                Cards
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  viewMode === 'table'
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                Table
              </button>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Filter Bar */}
      <div className="v22-card p-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
          <div className="relative lg:col-span-4">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search name, skills, role, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-9 rounded-lg text-xs"
            />
          </div>

          <div className="lg:col-span-2">
            <Select value={jobRoleFilter} onValueChange={setJobRoleFilter}>
              <SelectTrigger className="h-9 rounded-lg text-xs">
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                {uniqueJobRoles.map((role) => (
                  <SelectItem key={role} value={role}>
                    {role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <Select value={experienceFilter} onValueChange={setExperienceFilter}>
              <SelectTrigger className="h-9 rounded-lg text-xs">
                <SelectValue placeholder="All Experience" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Experience</SelectItem>
                {uniqueExperience.map((exp) => (
                  <SelectItem key={exp} value={exp}>
                    {exp}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-9 rounded-lg text-xs">
                <SelectValue placeholder="All Stages" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stages</SelectItem>
                {uniqueStatuses.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-2 flex gap-2">
            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger className="h-9 rounded-lg text-xs flex-1">
                <SelectValue placeholder="All Locations" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                {uniqueLocations.map((loc) => (
                  <SelectItem key={loc} value={loc}>
                    {loc}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {hasFilters && (
              <Button
                variant="ghost"
                size="icon"
                onClick={clearFilters}
                className="h-9 w-9 rounded-lg shrink-0 text-muted-foreground hover:text-destructive"
                title="Clear filters"
              >
                <FilterX className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Results */}
      {filteredCandidates.length === 0 ? (
        <div className="v22-card py-20 px-6 text-center">
          <div className="w-11 h-11 rounded-lg bg-secondary flex items-center justify-center mx-auto mb-3">
            <Users className="w-5 h-5 text-muted-foreground" />
          </div>
          <h3 className="font-display font-bold text-lg mb-1">
            No matching candidates
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-5">
            Adjust your search terms or clear active filters to restore results.
          </p>
          <Button onClick={clearFilters} variant="outline" className="rounded-lg gap-2">
            <FilterX className="w-4 h-4" />
            Clear Filters
          </Button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredCandidates.map((candidate, idx) => {
            const st = getStatusStyle(candidate.status);
            const score = computeMatchScore(candidate);

            return (
              <ScrollReveal key={candidate.id} variant="rise" delay={(idx % 3) * 65}>
                <div
                  onClick={() => setSelectedCandidateId(candidate.id)}
                  className="v22-card-hover p-5 h-full flex flex-col justify-between cursor-pointer group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-lg ring-1 flex items-center justify-center font-mono font-semibold text-xs shrink-0 ${getAvatarTone(
                            candidate.name
                          )}`}
                        >
                          {getInitials(candidate.name)}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display font-bold text-base truncate group-hover:text-signal transition-colors">
                            {candidate.name}
                          </h3>
                          <p className="text-xs text-muted-foreground truncate">
                            {candidate.jobRole}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`rounded-md text-[11px] font-medium px-2 py-0.5 border shrink-0 inline-flex items-center gap-1.5 ${st.badge}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                        {candidate.status}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs text-muted-foreground mb-4">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 truncate">
                          <Briefcase className="w-3.5 h-3.5 shrink-0" />
                          {candidate.workExperience || 'N/A'}
                        </span>
                        <span className="font-mono font-semibold text-foreground">
                          {score}% fit
                        </span>
                      </div>
                      <div className="flex items-center gap-2 truncate">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{candidate.location || 'Remote'}</span>
                      </div>
                      <div className="flex items-center gap-2 truncate">
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{candidate.email}</span>
                      </div>
                      <div className="flex items-center gap-2 truncate">
                        <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{candidate.education || 'N/A'}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {candidate.skills.slice(0, 4).map((skill, sIdx) => (
                        <span
                          key={sIdx}
                          className="text-[11px] px-2 py-0.5 rounded bg-secondary text-foreground/80 font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                      {candidate.skills.length > 4 && (
                        <span className="text-[11px] px-2 py-0.5 rounded bg-muted text-muted-foreground font-mono">
                          +{candidate.skills.length - 4}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-border/70 flex items-center justify-between gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      className="flex-1 h-8 rounded-md text-xs font-medium gap-1.5 group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCandidateId(candidate.id);
                      }}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Inspect Dossier
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-8 w-8 rounded-md shrink-0"
                      onClick={(e) => handleDownloadDossier(e, candidate)}
                      title="Download dossier"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      ) : (
        <div className="v22-card overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent bg-muted/25">
                  <TableHead className="pl-5 font-mono text-[10px] uppercase tracking-wider">Candidate</TableHead>
                  <TableHead className="font-mono text-[10px] uppercase tracking-wider">Role</TableHead>
                  <TableHead className="font-mono text-[10px] uppercase tracking-wider">Stage</TableHead>
                  <TableHead className="font-mono text-[10px] uppercase tracking-wider">Fit</TableHead>
                  <TableHead className="font-mono text-[10px] uppercase tracking-wider hidden md:table-cell">Location</TableHead>
                  <TableHead className="font-mono text-[10px] uppercase tracking-wider hidden lg:table-cell">Added</TableHead>
                  <TableHead className="text-right pr-5 font-mono text-[10px] uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCandidates.map((candidate) => {
                  const st = getStatusStyle(candidate.status);
                  const score = computeMatchScore(candidate);
                  return (
                    <TableRow
                      key={candidate.id}
                      onClick={() => setSelectedCandidateId(candidate.id)}
                      className="cursor-pointer hover:bg-muted/40"
                    >
                      <TableCell className="pl-5 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-md ring-1 flex items-center justify-center font-mono font-semibold text-[11px] shrink-0 ${getAvatarTone(
                              candidate.name
                            )}`}
                          >
                            {getInitials(candidate.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-sm truncate">
                              {candidate.name}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {candidate.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm font-medium">{candidate.jobRole}</p>
                        <p className="text-xs text-muted-foreground">
                          {candidate.workExperience}
                        </p>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`rounded-md text-[11px] font-medium px-2 py-0.5 border inline-flex items-center gap-1.5 ${st.badge}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                          {candidate.status}
                        </span>
                      </TableCell>
                      <TableCell className="font-mono text-xs font-semibold">
                        {score}%
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground hidden md:table-cell">
                        {candidate.location}
                      </TableCell>
                      <TableCell className="text-xs font-mono text-muted-foreground hidden lg:table-cell">
                        {formatShortDate(candidate.dateAdded)}
                      </TableCell>
                      <TableCell
                        className="text-right pr-5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-md"
                            onClick={() => setSelectedCandidateId(candidate.id)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-md"
                            onClick={(e) => handleDownloadDossier(e, candidate)}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <CandidateDetailSheet
        candidate={selectedCandidate}
        open={Boolean(selectedCandidate)}
        onOpenChange={(open) => {
          if (!open) setSelectedCandidateId(null);
        }}
        canEdit={isAuthenticated}
      />
    </div>
  );

  if (isAuthenticated) {
    return (
      <WorkspaceShell
        pageTitle="Directory"
        pageBadge={`${candidates.length} Profiles`}
        onSelectCandidate={(c) => setSelectedCandidateId(c.id)}
      >
        {directoryContent}
      </WorkspaceShell>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {directoryContent}
      </main>
    </div>
  );
};

export default CandidatePage;

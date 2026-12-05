import { useState, useEffect } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Candidate, useCandidate } from '@/contexts/CandidateContext';
import {
  STATUS_ORDER,
  computeMatchScore,
  downloadCandidateProfile,
  formatShortDate,
  getAvatarTone,
  getInitials,
  getStatusStyle,
} from '@/lib/candidateUtils';
import { useToast } from '@/hooks/use-toast';
import {
  Briefcase,
  Calendar,
  Check,
  Copy,
  Download,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Save,
  Trash2,
} from 'lucide-react';

interface CandidateDetailSheetProps {
  candidate: Candidate | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canEdit?: boolean;
}

export function CandidateDetailSheet({
  candidate,
  open,
  onOpenChange,
  canEdit = false,
}: CandidateDetailSheetProps) {
  const { updateCandidate, deleteCandidate } = useCandidate();
  const { toast } = useToast();
  const [status, setStatus] = useState<Candidate['status']>('New');
  const [notes, setNotes] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (candidate) {
      setStatus(candidate.status);
      setNotes(candidate.notes || '');
    }
  }, [candidate]);

  if (!candidate) return null;

  const style = getStatusStyle(status);
  const score = computeMatchScore(candidate);
  const hasChanges = status !== candidate.status || notes !== (candidate.notes || '');

  const handleCopy = (label: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1500);
    toast({
      title: `${label} copied`,
      description: value,
    });
  };

  const handleSave = () => {
    updateCandidate(candidate.id, { status, notes });
    toast({
      title: 'Dossier updated',
      description: `${candidate.name} moved to ${status}.`,
    });
  };

  const handleDelete = () => {
    deleteCandidate(candidate.id);
    onOpenChange(false);
    toast({
      title: 'Candidate removed',
      description: `${candidate.name} was deleted from your pipeline.`,
    });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto v22-subtle-scroll p-0 border-l border-border/90">
        {/* Dossier Top Header */}
        <div className="p-6 pb-5 border-b border-border/80 bg-secondary/35">
          <SheetHeader className="text-left space-y-0">
            <div className="flex items-start justify-between gap-4 pr-6">
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className={`w-12 h-12 rounded-lg ring-1 flex items-center justify-center font-mono font-bold text-sm shrink-0 ${getAvatarTone(
                    candidate.name
                  )}`}
                >
                  {getInitials(candidate.name)}
                </div>
                <div className="min-w-0">
                  <SheetTitle className="text-xl font-bold tracking-tight truncate">
                    {candidate.name}
                  </SheetTitle>
                  <SheetDescription className="text-sm text-foreground/80 mt-0.5">
                    {candidate.jobRole}
                  </SheetDescription>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="font-serif text-3xl text-signal leading-none">
                  {score}%
                </p>
                <p className="font-mono text-[9px] uppercase text-muted-foreground mt-1">
                  FIT INDEX
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-4 flex-wrap">
              <span
                className={`rounded-md px-2.5 py-0.5 text-xs font-medium border inline-flex items-center gap-1.5 ${style.badge}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                {status}
              </span>
              {candidate.source && (
                <span className="rounded-md px-2 py-0.5 text-xs font-mono text-muted-foreground bg-card border border-border/80">
                  {candidate.source}
                </span>
              )}
            </div>
          </SheetHeader>

          <div className="flex items-center gap-2 mt-5">
            <Button
              size="sm"
              variant="outline"
              className="flex-1 rounded-lg h-8 text-xs font-medium bg-card"
              onClick={() => handleCopy('Email', candidate.email)}
            >
              {copiedField === 'Email' ? (
                <Check className="w-3.5 h-3.5 mr-1.5 text-[#15803D]" />
              ) : (
                <Mail className="w-3.5 h-3.5 mr-1.5" />
              )}
              Copy Email
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="flex-1 rounded-lg h-8 text-xs font-medium bg-card"
              onClick={() => {
                downloadCandidateProfile(candidate);
                toast({
                  title: 'Dossier downloaded',
                  description: `Exported summary for ${candidate.name}.`,
                });
              }}
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              Export Dossier
            </Button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          <div className="space-y-3">
            <h4 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Contact & Credentials
            </h4>
            <div className="grid grid-cols-1 gap-2 text-sm">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-muted/40 border border-border/70">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="truncate font-medium">{candidate.email}</span>
                </div>
                <button
                  onClick={() => handleCopy('Email', candidate.email)}
                  className="text-muted-foreground hover:text-foreground p-1 rounded"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-muted/40 border border-border/70">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="font-mono text-xs sm:text-sm">{candidate.phone}</span>
                </div>
                <button
                  onClick={() => handleCopy('Phone', candidate.phone)}
                  className="text-muted-foreground hover:text-foreground p-1 rounded"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-lg bg-muted/40 border border-border/70">
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mb-1">
                    <MapPin className="w-3.5 h-3.5" />
                    Location
                  </div>
                  <p className="font-medium text-xs sm:text-sm truncate">
                    {candidate.location || 'Remote'}
                  </p>
                </div>
                <div className="p-2.5 rounded-lg bg-muted/40 border border-border/70">
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mb-1">
                    <Briefcase className="w-3.5 h-3.5" />
                    Experience
                  </div>
                  <p className="font-medium text-xs sm:text-sm truncate">
                    {candidate.workExperience || 'Not specified'}
                  </p>
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-muted/40 border border-border/70">
                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mb-1">
                  <GraduationCap className="w-3.5 h-3.5" />
                  Education
                </div>
                <p className="font-medium text-sm">
                  {candidate.education || 'Not specified'}
                </p>
              </div>

              {candidate.resumeUrl && (
                <div className="p-2.5 rounded-lg bg-signal-soft/50 border border-signal/25 flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-signal shrink-0" />
                  <span className="text-xs font-medium text-foreground truncate">
                    Attachment: {candidate.resumeUrl}
                  </span>
                </div>
              )}
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <h4 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Competencies ({candidate.skills.length})
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {candidate.skills.length > 0 ? (
                candidate.skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="rounded-md px-2.5 py-1 text-xs font-medium bg-secondary text-foreground"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-xs text-muted-foreground">No skills listed.</p>
              )}
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Stage & Notes
              </h4>
              <span className="text-[11px] font-mono text-muted-foreground flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {formatShortDate(candidate.lastUpdated)}
              </span>
            </div>

            {canEdit ? (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Pipeline Stage
                  </label>
                  <Select
                    value={status}
                    onValueChange={(v) => setStatus(v as Candidate['status'])}
                  >
                    <SelectTrigger className="rounded-lg h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_ORDER.map((s) => {
                        const st = getStatusStyle(s);
                        return (
                          <SelectItem key={s} value={s}>
                            <span className="flex items-center gap-2">
                              <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                              {s}
                            </span>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Evaluation Notes
                  </label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={4}
                    placeholder="Record interview impressions or next steps..."
                    className="rounded-lg resize-none text-sm"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleDelete}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4 mr-1.5" />
                    Delete
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={!hasChanges}
                    onClick={handleSave}
                    className="rounded-lg px-4"
                  >
                    <Save className="w-4 h-4 mr-1.5" />
                    Save Changes
                  </Button>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-lg bg-muted/40 border border-border/70 text-sm text-foreground/90 leading-relaxed">
                {candidate.notes || 'No recruiter notes available.'}
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-border/70 flex items-center justify-between text-xs text-muted-foreground font-mono">
            <span>ID #{candidate.id.slice(-6)}</span>
            <span>Added {formatShortDate(candidate.dateAdded)}</span>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

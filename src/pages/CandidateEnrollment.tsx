import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { WorkspaceShell } from '@/components/WorkspaceShell';
import { ScrollReveal } from '@/components/motion/ScrollChoreography';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCandidate } from '@/contexts/CandidateContext';
import { toast } from '@/hooks/use-toast';
import { getAvatarTone, getInitials } from '@/lib/candidateUtils';
import {
  ArrowRight,
  Briefcase,
  Check,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Plus,
  Upload,
  X,
} from 'lucide-react';

const JOB_ROLES = [
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Data Engineer',
  'Data Scientist',
  'Product Manager',
  'Project Manager',
  'UX Designer',
  'DevOps Engineer',
  'Quality Assurance',
  'Business Analyst',
  'HR Manager',
  'Marketing Manager',
  'Sales Manager',
  'Customer Success Manager',
];

const EXPERIENCE_LEVELS = [
  'Fresh Graduate',
  '0-1 years',
  '1-3 years',
  '2-4 years',
  '3-5 years',
  '5+ years',
  '10+ years',
];

const SOURCES = ['Direct', 'LinkedIn', 'Referral', 'GitHub', 'Inbound', 'Agency'];

const SUGGESTED_SKILLS = [
  'React',
  'TypeScript',
  'Node.js',
  'Python',
  'AWS',
  'SQL',
  'Figma',
  'Product Strategy',
  'Kubernetes',
];

const CandidateEnrollment = () => {
  const navigate = useNavigate();
  const { addCandidate } = useCandidate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    jobRole: '',
    workExperience: '',
    education: '',
    location: '',
    source: 'Direct',
    notes: '',
  });

  const [skills, setSkills] = useState<string[]>([]);
  const [currentSkill, setCurrentSkill] = useState('');
  const [resumeFileName, setResumeFileName] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const addSkill = (value?: string) => {
    const clean = (value ?? currentSkill).trim();
    if (clean && !skills.includes(clean)) {
      setSkills((prev) => [...prev, clean]);
      if (!value) setCurrentSkill('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setResumeFileName(
        `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`
      );
      toast({
        title: 'Resume attached',
        description: file.name,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (!formData.name || !formData.email || !formData.phone || !formData.jobRole) {
        toast({
          title: 'Missing required fields',
          description: 'Name, email, phone, and job role are required.',
          variant: 'destructive',
        });
        return;
      }

      addCandidate({
        ...formData,
        skills,
        resumeUrl: resumeFileName || undefined,
      });

      toast({
        title: 'Candidate enrolled',
        description: `${formData.name} added to the pipeline ledger.`,
      });

      navigate('/admin-dashboard');
    } catch {
      toast({
        title: 'Enrollment failed',
        description: 'Could not save candidate. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const previewName = formData.name.trim() || 'New Candidate';

  return (
    <WorkspaceShell pageTitle="Enroll Candidate" pageBadge="Intake">
      <div className="space-y-6">
        <ScrollReveal variant="wipe" duration={560}>
          <div className="pb-5 border-b border-border/80">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground mb-1">
              NEW DOSSIER INTAKE
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Enroll a{' '}
              <span className="font-serif italic font-normal text-signal">
                Candidate
              </span>
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form Column */}
          <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-5">
            <ScrollReveal variant="rise">
              <div className="v22-card p-6 space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground pb-2 border-b border-border/70">
                  01 / Identity & Contact
                </p>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="name" className="text-xs font-medium">
                      Full Name *
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="e.g., Priya Nair"
                      className="h-9 rounded-lg"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-xs font-medium">
                      Email Address *
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="priya.nair@domain.com"
                      className="h-9 rounded-lg"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="phone" className="text-xs font-medium">
                      Phone Number *
                    </Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      placeholder="+1 (555) 234-5678"
                      className="h-9 rounded-lg"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="location" className="text-xs font-medium">
                      Location
                    </Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      placeholder="San Francisco, CA"
                      className="h-9 rounded-lg"
                    />
                  </div>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="rise" delay={70}>
              <div className="v22-card p-6 space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground pb-2 border-b border-border/70">
                  02 / Role, Tenure & Attribution
                </p>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Job Role *</Label>
                    <Select
                      value={formData.jobRole}
                      onValueChange={(v) => handleInputChange('jobRole', v)}
                    >
                      <SelectTrigger className="h-9 rounded-lg">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        {JOB_ROLES.map((r) => (
                          <SelectItem key={r} value={r}>
                            {r}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Experience</Label>
                    <Select
                      value={formData.workExperience}
                      onValueChange={(v) => handleInputChange('workExperience', v)}
                    >
                      <SelectTrigger className="h-9 rounded-lg">
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        {EXPERIENCE_LEVELS.map((lvl) => (
                          <SelectItem key={lvl} value={lvl}>
                            {lvl}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Source</Label>
                    <Select
                      value={formData.source}
                      onValueChange={(v) => handleInputChange('source', v)}
                    >
                      <SelectTrigger className="h-9 rounded-lg">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SOURCES.map((src) => (
                          <SelectItem key={src} value={src}>
                            {src}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="education" className="text-xs font-medium">
                    Education
                  </Label>
                  <Input
                    id="education"
                    value={formData.education}
                    onChange={(e) => handleInputChange('education', e.target.value)}
                    placeholder="e.g., B.S. in Computer Science"
                    className="h-9 rounded-lg"
                  />
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="rise" delay={140}>
              <div className="v22-card p-6 space-y-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground pb-2 border-b border-border/70">
                  03 / Skills, Resume & Notes
                </p>

                <div className="space-y-3">
                  <Label className="text-xs font-medium">Skills</Label>
                  <div className="flex gap-2">
                    <Input
                      value={currentSkill}
                      onChange={(e) => setCurrentSkill(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Type a skill and press Enter..."
                      className="h-9 rounded-lg flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => addSkill()}
                      className="h-9 rounded-lg px-3.5 gap-1.5 text-xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add
                    </Button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[10px] uppercase text-muted-foreground mr-1">
                      Suggested:
                    </span>
                    {SUGGESTED_SKILLS.filter((s) => !skills.includes(s))
                      .slice(0, 6)
                      .map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => addSkill(s)}
                          className="text-[11px] px-2 py-0.5 rounded border border-dashed border-border hover:border-signal hover:text-signal transition-colors"
                        >
                          + {s}
                        </button>
                      ))}
                  </div>

                  {skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {skills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium bg-secondary text-foreground"
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() => removeSkill(skill)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Resume Attachment</Label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border border-dashed border-border hover:border-foreground/40 rounded-lg p-5 text-center cursor-pointer bg-muted/25 hover:bg-muted/45 transition-colors"
                  >
                    {resumeFileName ? (
                      <div className="flex items-center justify-center gap-2 text-sm font-medium text-signal">
                        <FileText className="w-4 h-4" />
                        <span>{resumeFileName}</span>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <Upload className="w-5 h-5 text-muted-foreground mx-auto mb-1.5" />
                        <p className="text-xs font-medium text-foreground">
                          Click to attach resume (PDF, DOCX, TXT)
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          File metadata is indexed on the candidate dossier
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="notes" className="text-xs font-medium">
                    Recruiter Notes
                  </Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    placeholder="Initial screen highlights, compensation expectations, availability..."
                    rows={4}
                    className="rounded-lg resize-none"
                  />
                </div>
              </div>
            </ScrollReveal>

            <div className="flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/admin-dashboard')}
                className="h-9 rounded-lg px-4 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-9 rounded-lg px-5 gap-2 text-xs font-medium"
              >
                <Check className="w-3.5 h-3.5" />
                {isSubmitting ? 'Enrolling...' : 'Enroll Candidate'}
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </form>

          {/* Sticky Live Dossier Preview */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="v22-card p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-border/70">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  LIVE PREVIEW
                </span>
                <span className="rounded-md px-2 py-0.5 text-[11px] font-medium bg-[#2563EB]/10 text-[#1D4ED8] dark:text-[#93C5FD] border border-[#2563EB]/25">
                  New
                </span>
              </div>

              <div className="flex items-center gap-3.5">
                <div
                  className={`w-11 h-11 rounded-lg ring-1 flex items-center justify-center font-mono font-bold text-sm shrink-0 ${getAvatarTone(
                    previewName
                  )}`}
                >
                  {getInitials(previewName)}
                </div>
                <div className="min-w-0">
                  <p className="font-display font-bold text-base truncate">
                    {previewName}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {formData.jobRole || 'Role not selected'}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 text-xs text-muted-foreground pt-2 border-t border-border/70">
                <div className="flex items-center gap-2 truncate">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {formData.email || 'email@domain.com'}
                  </span>
                </div>
                <div className="flex items-center gap-2 truncate">
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span>{formData.phone || '+1 (555) 000-0000'}</span>
                </div>
                <div className="flex items-center gap-2 truncate">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{formData.location || 'Location pending'}</span>
                </div>
                <div className="flex items-center gap-2 truncate">
                  <Briefcase className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {formData.workExperience || 'Tenure pending'} ·{' '}
                    {formData.source}
                  </span>
                </div>
                <div className="flex items-center gap-2 truncate">
                  <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {formData.education || 'Education pending'}
                  </span>
                </div>
              </div>

              {skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border/70">
                  {skills.map((s) => (
                    <span
                      key={s}
                      className="text-[11px] px-2 py-0.5 rounded bg-secondary text-foreground font-medium"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
};

export default CandidateEnrollment;

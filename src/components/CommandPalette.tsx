import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from 'next-themes';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command';
import { Candidate, useCandidate } from '@/contexts/CandidateContext';
import { useAuth } from '@/contexts/AuthContext';
import { getStatusStyle } from '@/lib/candidateUtils';
import {
  Home,
  LayoutDashboard,
  Moon,
  Shield,
  Sun,
  UserPlus,
  Users,
} from 'lucide-react';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectCandidate?: (candidate: Candidate) => void;
}

export function CommandPalette({
  open,
  onOpenChange,
  onSelectCandidate,
}: CommandPaletteProps) {
  const navigate = useNavigate();
  const { candidates } = useCandidate();
  const { isAuthenticated } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [open, onOpenChange]);

  const runAction = (fn: () => void) => {
    onOpenChange(false);
    fn();
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Search candidates, roles, or jump to views..." />
      <CommandList>
        <CommandEmpty>No matching commands or candidates found.</CommandEmpty>

        <CommandGroup heading="Navigation">
          <CommandItem onSelect={() => runAction(() => navigate('/'))}>
            <Home className="mr-2 h-4 w-4 text-muted-foreground" />
            <span>Portal Home</span>
            <CommandShortcut>G H</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => runAction(() => navigate('/candidate-page'))}>
            <Users className="mr-2 h-4 w-4 text-muted-foreground" />
            <span>Talent Directory</span>
            <CommandShortcut>G T</CommandShortcut>
          </CommandItem>
          {isAuthenticated ? (
            <>
              <CommandItem onSelect={() => runAction(() => navigate('/admin-dashboard'))}>
                <LayoutDashboard className="mr-2 h-4 w-4 text-primary" />
                <span>Dashboard v22</span>
                <CommandShortcut>G D</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => runAction(() => navigate('/candidate-enrollment'))}>
                <UserPlus className="mr-2 h-4 w-4 text-emerald-500" />
                <span>Enroll New Candidate</span>
                <CommandShortcut>C</CommandShortcut>
              </CommandItem>
            </>
          ) : (
            <CommandItem onSelect={() => runAction(() => navigate('/admin-login'))}>
              <Shield className="mr-2 h-4 w-4 text-primary" />
              <span>Admin Sign In</span>
            </CommandItem>
          )}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Candidates">
          {candidates.slice(0, 8).map((c) => {
            const st = getStatusStyle(c.status);
            return (
              <CommandItem
                key={c.id}
                value={`${c.name} ${c.jobRole} ${c.email} ${c.skills.join(' ')}`}
                onSelect={() =>
                  runAction(() => {
                    if (onSelectCandidate) {
                      onSelectCandidate(c);
                    } else {
                      navigate('/candidate-page');
                    }
                  })
                }
              >
                <span className={`w-2 h-2 rounded-full mr-2.5 shrink-0 ${st.dot}`} />
                <span className="font-medium">{c.name}</span>
                <span className="ml-2 text-xs text-muted-foreground truncate">
                  {c.jobRole}
                </span>
                <CommandShortcut>{c.status}</CommandShortcut>
              </CommandItem>
            );
          })}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Appearance">
          <CommandItem
            onSelect={() =>
              runAction(() =>
                setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
              )
            }
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="mr-2 h-4 w-4 text-amber-500" />
            ) : (
              <Moon className="mr-2 h-4 w-4 text-indigo-500" />
            )}
            <span>
              Switch to {resolvedTheme === 'dark' ? 'Light' : 'Dark'} Mode
            </span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

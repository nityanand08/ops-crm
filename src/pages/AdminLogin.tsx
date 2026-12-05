import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from 'lucide-react';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const performLogin = async (loginEmail: string, loginPassword: string) => {
    setIsLoading(true);
    try {
      const success = await login(loginEmail, loginPassword);
      if (success) {
        toast({
          title: 'Signed in to OpsCRM v22',
          description: 'Opening executive pipeline workspace.',
        });
        navigate('/admin-dashboard');
      } else {
        toast({
          title: 'Invalid credentials',
          description: 'Use admin@crm.com / admin123 or One-Click Demo Sign In.',
          variant: 'destructive',
        });
      }
    } catch {
      toast({
        title: 'Authentication error',
        description: 'Something went wrong while signing in.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  const handleDemoLogin = async () => {
    setEmail('admin@crm.com');
    setPassword('admin123');
    await performLogin('admin@crm.com', 'admin123');
  };

  return (
    <div className="min-h-screen bg-background text-foreground grid lg:grid-cols-12">
      {/* Left Architectural Editorial Column */}
      <div className="hidden lg:flex lg:col-span-5 xl:col-span-6 bg-[#141413] text-[#F2F0EB] p-12 flex-col justify-between border-r border-white/10 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-md bg-[#F2F0EB] text-[#141413] flex items-center justify-center font-serif italic text-xl leading-none">
              O
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-display font-bold text-base tracking-tight">
                OpsCRM
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-stone-400">
                CRM / 22
              </span>
            </div>
          </Link>
        </div>

        <div className="relative z-10 space-y-6 max-w-md">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#E8623C]">
            <span className="w-5 h-[2px] bg-[#E8623C]" />
            <span>Administrative Console</span>
          </div>
          <h2 className="font-display text-4xl xl:text-5xl font-bold tracking-tight leading-[1.04]">
            Structured hiring,{' '}
            <span className="font-serif italic font-normal text-[#E8623C]">
              measured
            </span>{' '}
            at every stage.
          </h2>
          <p className="text-stone-400 text-sm leading-relaxed">
            Access Dashboard v22 to manage candidate dossiers, run drag-and-drop
            stage transitions, and inspect live funnel telemetry.
          </p>

          <div className="pt-4 border-t border-white/10 grid grid-cols-3 gap-4 text-xs">
            <div>
              <p className="font-serif text-2xl text-white">05</p>
              <p className="font-mono text-[10px] text-stone-400 uppercase mt-0.5">
                Stage Columns
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl text-white">⌘K</p>
              <p className="font-mono text-[10px] text-stone-400 uppercase mt-0.5">
                Quick Launcher
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl text-white">CSV</p>
              <p className="font-mono text-[10px] text-stone-400 uppercase mt-0.5">
                Instant Export
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 font-mono text-[11px] text-stone-500 uppercase tracking-wider">
          OpsCRM RECRUITMENT SYSTEMS · EDITION 22.0
        </div>
      </div>

      {/* Right Authentication Form */}
      <div className="lg:col-span-7 xl:col-span-6 flex flex-col justify-center p-6 sm:p-12">
        <div className="w-full max-w-md mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground mb-8 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Portal Overview
          </Link>

          <div className="mb-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-signal mb-2">
              AUTHENTICATION
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight">
              Sign in to Workspace
            </h1>
            <p className="text-sm text-muted-foreground mt-1.5">
              Enter your administrator credentials to open Dashboard v22.
            </p>
          </div>

          <div className="v22-card p-6 sm:p-7 space-y-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-medium">
                  Work Email
                </Label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@crm.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9 h-10 rounded-lg"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9 pr-10 h-10 rounded-lg"
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-10 rounded-lg gap-2 font-medium"
                disabled={isLoading}
              >
                {isLoading ? 'Authenticating...' : 'Sign In'}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>

            <div className="pt-4 border-t border-border/80 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-foreground">
                  Demo Credentials
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  admin@crm.com / admin123
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={handleDemoLogin}
                disabled={isLoading}
                className="w-full h-9 rounded-lg text-xs font-medium border-foreground/20 hover:border-signal hover:text-signal"
              >
                One-Click Demo Sign In
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

import { useLocation, Link } from 'react-router-dom';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      '404 Error: User attempted to access non-existent route:',
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
      <div className="v22-card max-w-md w-full p-8 text-center space-y-4">
        <span className="w-10 h-10 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-serif italic text-xl mx-auto">
          O
        </span>
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-signal">
          Error 404
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">
          Route not found
        </h1>
        <p className="text-sm text-muted-foreground">
          The path{' '}
          <code className="font-mono text-xs bg-secondary px-1.5 py-0.5 rounded">
            {location.pathname}
          </code>{' '}
          does not exist in OpsCRM CRM.
        </p>
        <div className="pt-2">
          <Link to="/">
            <Button className="rounded-lg gap-2">
              <ArrowLeft className="w-4 h-4" />
              Return to Portal
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;

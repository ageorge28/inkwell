import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Car } from 'lucide-react';

export default function PaywallBanner() {
  const token = useAuthStore(s => s.token);
  const location = useLocation();

  return (
    <Card className="border-2">
      <CardContent className="space-y-3 py-8 text-center">
        <h3 className="text-xl font-bold">* This story is for members only</h3>
        <p className="text-muted-foreground">
          Become a premium member to read this and every member-only story, with
          no limits.
        </p>
        <div className="flex justify-center gap-2">
          <Button asChild>
            <Link to="/pricing">Upgrade to Premium</Link>
          </Button>
          {!token && (
            <Button asChild variant="outline">
              <Link to="/login" state={{ from: location.pathname }}>
                Log In
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { useRazorpay } from '@/hooks/useRazorpay';
import { formatDate, rupees } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Car } from 'lucide-react';

const perks = [
  'Unlimited member-only-stories',
  'Support the writers you read',
  'No auto-renewal: you stay in control',
];

export default function Pricing() {
  const { token, user } = useAuthStore();
  const navigate = useNavigate();
  const { subscribe, loadingPlan } = useRazorpay();

  const { data: plans = [] } = useQuery({
    queryKey: ['plans'],
    queryFn: () => api.get('/plans').then(r => r.data),
  });

  const monthly = plans.find(p => p.interval === 'monthly');
  const annual = plans.find(p => p.interval === 'annual');
  const savings =
    monthly && annual
      ? Math.round(100 - (annual.amount / (monthly.amount * 12)) * 100)
      : 0;

  return (
    <div className="space-y-8">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold">Read without limits</h1>
        <p className="text-muted-foreground">
          Become a premium member and unlock every member-only story.
        </p>
        {user?.is_premium && (
          <p className="text-sm">
            You are premium until{' '}
            <strong>{formatDate(user.premium_expires_at)}</strong>Buying again
            adds time to your current plan.
          </p>
        )}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {plans.map(plan => (
          <Card key={plan.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                {plan.name}
                {plan.interval === 'annual' && savings > 0 && (
                  <Badge>Save {savings}%</Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-3xl font-bold">
                {rupees(plan.amount / 100)}
                <span className="text-base font-normal text-muted-foreground">
                  / {plan.interval === 'annual' ? 'year' : 'month'}
                </span>
              </p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {perks.map(p => (
                  <li key={p}>✓ {p}</li>
                ))}
              </ul>
              <Button
                className="w-full"
                disabled={loadingPlan === plan.id}
                onClick={() =>
                  token
                    ? subscribe(plan)
                    : navigate('/login', { state: { from: '/pricing' } })
                }
              >
                {loadingPlan === plan.id
                  ? 'Opening checkout...'
                  : token
                    ? 'Subscribe'
                    : 'Log in to subscribe'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

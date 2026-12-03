import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { formatDate, rupees } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function Billing() {
  const { data: sub } = useQuery({
    queryKey: ['subscription'],
    queryFn: () => api.get('/subscription').then(r => r.data),
  });
  const { data: payments = [], isLoading } = useQuery({
    queryKey: ['billing'],
    queryFn: () => api.get('/billing').then(r => r.data.data),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Billing</h1>

      <Card>
        <CardContent className="flex items-center justify-between py-6">
          <div>
            <p className="text-sm text-muted-foreground">Membership Status</p>
            {sub?.is_premium ? (
              <p className="font-semibold">
                Premium ({sub.plan}) until {formatDate(sub.expires_at)}{' '}
              </p>
            ) : (
              <p className="font-semibold">Free member</p>
            )}
          </div>
          {sub?.is_premium ? (
            <Badge>Active</Badge>
          ) : (
            <Button asChild>
              <Link to="/pricing">Upgrade</Link>
            </Button>
          )}
        </CardContent>
      </Card>

      <h2 className="text-lg font-semibold">Payment History</h2>
      {isLoading ? (
        <p>Loading...</p>
      ) : payments.length === 0 ? (
        <p className="text-muted-foreground">No payments yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-muted-foreground">
              <tr>
                <th className="py-2">Invoice</th>
                <th>Date</th>
                <th>Plan</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {payments.map(p => (
                <tr key={p.id} className="border-b">
                  <td className="py-3 font-mono">{p.invoice_number}</td>
                  <td>{formatDate(p.paid_at)}</td>
                  <td>{p.plan}</td>
                  <td>{rupees(p.amount)}</td>
                  <td>
                    <Link className="underline" to={`/billing/${p.id}`}>
                      View receipt
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

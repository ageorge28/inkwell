import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { formatDate, rupees } from '@/lib/format';
import { Button } from '@/components/ui/button';

export default function Invoice() {
  const { id } = useParams();
  const {
    data: inv,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['invoice', id],
    queryFn: () => api.get(`/billing/${id}`).then(r => r.data.data),
  });

  if (isLoading) return <p>Loading...</p>;
  if (isError) return <p>Receipt not found.</p>;

  return (
    <div className="mx-auto max-w-xl space-y-6 rounded-lg border p-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Inkwell</h1>
          <p className="text-sm text-muted-foreground">Payment Receipt</p>
        </div>
        <div className="text-right text-sm">
          <p className="font-mono">{inv.invoice_number}</p>
          <p>{formatDate(inv.paid_at)}</p>
        </div>
      </div>

      <div className="text-sm">
        <p className="text-sm text-muted-foreground">Billed to.</p>
        <p className="font-medium">{inv.customer?.name}</p>
        <p>{inv.customer?.email}</p>
      </div>

      <table className="w-full text-sm">
        <tbody>
          <tr className="border-y">
            <td className="py-3">
              {inv.plan} membership ({formatDate(inv.period_start)}) to (
              {formatDate(inv.period_end)})
            </td>
            <td className="text-right">{rupees(inv.amount)}</td>
          </tr>
          <tr>
            <td className="py-3 font-semibold">Total paid</td>
            <td className="text-right font-semibold">{rupees(inv.amount)}</td>
          </tr>
        </tbody>
      </table>
      <p className="text-xs text-muted-foreground">
        Razorpay payment id: {inv.razorpay_payment_id}
      </p>
      <Button className="print:hidden" onClick={() => window.print()}>
        Print / Save as PDF
      </Button>
    </div>
  );
}

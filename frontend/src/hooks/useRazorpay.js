import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, errorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/auth';

function loadRazorpayScript() {
  return new Promise(resolve => {
    if (window.razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function useRazorpay() {
  const [loadingPlan, setLoadingPlan] = useState(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, setUser } = useAuthStore();

  const subscribe = async plan => {
    setLoadingPlan(plan.id);
    try {
      if (!(await loadRazorpayScript())) {
        throw new Error(
          'Could not load Razorpay script. Please check your internet connection.',
        );
      }

      // 1) Ask OUR server to create the order (it picks the price).
      const { data: order } = await api.post('/subscription/checkout', {
        plan_id: plan.id,
      });

      const razorpay = new window.Razorpay({
        key: order.key,
        amount: order.amount,
        currency: order.currency,
        order_id: order.order_id,
        name: 'Inkwell',
        description: `${plan.name} membership`,
        prefill: { name: user?.name, email: user?.email },
        theme: { color: '#111827' },

        // 2) Called by Razorpay after payment. Contains the payment_id, order_id, and signature which we must verify.
        handler: async response => {
          try {
            const { data } = await api.post('/subscription/verify', response);
            setUser(data.user);
            queryClient.invalidateQueries(); // refetch everything so locked stories unlock
            toast.success(data.message);
            navigate('/billing');
          } catch (e) {
            toast.error(errorMessage(e));
          }
        },
      });

      razorpay.on('payment.failed', res => {
        toast.error(res.error?.description ?? 'Payment failed');
      });
      razorpay.open();
    } catch (e) {
      toast.error(e.response ? errorMessage(e) : e.message);
    } finally {
      setLoadingPlan(null);
    }
  };

  return { subscribe, loadingPlan };
}

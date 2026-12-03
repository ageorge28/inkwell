<?php

namespace App\Services;

use App\Models\Payment;
use App\Models\Plan;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SubscriptionService
{
    public function __construct(private RazorpayService $razorpay) {}

    public function startCheckout(User $user, Plan $plan): array
    {
        $receipt = 'INK-' . now()->format('Ymd') . '-' . Str::upper(Str::random(6));
        // also our invoice number 
        $order = $this->razorpay->createOrder(
            $plan->amount,
            $receipt,
            [
                'user_id' => (string) $user->id,
                'plan' => $plan->slug,
            ]
        );
        Payment::create([
            'user_id' => $user->id,
            'plan_id' => $plan->id,
            'razorpay_order_id' => $order['id'],
            'amount' => $plan->amount,
            'currency' => 'INR',
            'status' => 'created',
            'receipt_number' => $receipt,
        ]);
        return [
            'order_id' => $order['id'],
            'amount' => $order['amount'],
            'currency' => $order['currency'],
            'key' => config('services.razorpay.key'),
            // the PUBLIC key id, safe for the browser 
        ];
    }

    /** Idempotent: calling it twice for the same order grants premium only once. */
    public function activate(string $orderId, string $paymentId, ?string $signature = null): Payment
    {
        return DB::transaction(function () use ($orderId, $paymentId, $signature) {
            // lockForUpdate makes a second simultaneous call wait here, then see 'paid'. 
            $payment = Payment::where('razorpay_order_id', $orderId)->lockForUpdate()->firstOrFail();
            if ($payment->status === 'paid') {
                return $payment;
            }
            $user = User::lockForUpdate()->findOrFail($payment->user_id);
            $plan = $payment->plan;
            // Renewing early? Add time on top of what they already have. 
            $startsAt = $user->hasActivePremium() ? $user->premium_expires_at : now();
            $endsAt = $startsAt->copy()->addDays($plan->duration_days);

            $subscription = Subscription::create([
                'user_id' => $user->id,
                'plan_id' => $plan->id,
                'starts_at' => $startsAt,
                'ends_at' => $endsAt,
                'status' => 'active',
            ]);
            // forceFill because is_premium is intentionally not mass-assignable. 
            $user->forceFill(['is_premium' => true, 'premium_expires_at' => $endsAt])->save();
            $payment->update([
                'status' => 'paid',
                'razorpay_payment_id' => $paymentId,
                'razorpay_signature' => $signature,
                'subscription_id' => $subscription->id,
                'paid_at' => now(),
            ]);
            return $payment->fresh('plan');
        });
    }
    public function markFailed(string $orderId): void
    {
        Payment::where('razorpay_order_id', $orderId)->where('status', 'created')->update(['status' => 'failed']);
    }
}

<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaymentResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'invoice_number' => $this->receipt_number,
            'plan' => $this->plan?->name,
            'interval' => $this->plan?->interval,
            'amount' => $this->amount / 100, // rupees, for display 
            'currency' => $this->currency,
            'status' => $this->status,
            'razorpay_payment_id' => $this->razorpay_payment_id,
            'paid_at' => $this->paid_at,
            'period_start' => $this->whenLoaded('subscription', fn() => $this->subscription?->starts_at),
            'period_end' => $this->whenLoaded('subscription', fn() => $this->subscription?->ends_at),
            'customer' => $this->whenLoaded('user', fn() => ['name' => $this->user->name, 'email' => $this->user->email]),
        ];
    }
}

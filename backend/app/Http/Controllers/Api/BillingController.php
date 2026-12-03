<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PaymentResource;
use App\Models\Payment;
use Illuminate\Http\Request;

class BillingController extends Controller
{
    public function index(Request $request)
    {
        $payments = $request->user()->payments()->with('plan')->where('status', 'paid')->latest('paid_at')->paginate(20);
        return PaymentResource::collection($payments);
    }
    public function show(Request $request, Payment $payment)
    {
        // 404 (not 403) so we do not even confirm that someone else’s invoice exists. 
        abort_unless($payment->user_id === $request->user()->id && $payment->status === 'paid', 404);
        return new PaymentResource($payment->load(['plan', 'subscription', 'user']));
    }
}

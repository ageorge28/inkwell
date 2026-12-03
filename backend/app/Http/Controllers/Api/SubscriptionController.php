<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\Payment;
use App\Models\Plan;
use App\Services\RazorpayService;
use App\Services\SubscriptionService;
use Illuminate\Http\Request;
use Razorpay\Api\Errors\SignatureVerificationError;

class SubscriptionController extends Controller
{

    public function checkout(Request $request, SubscriptionService $service)
    {
        $data = $request->validate([
            'plan_id' => ['required', 'integer', 'exists:plans,id']
        ]);
        $plan = Plan::where('is_active', true)->findOrFail($data['plan_id']);
        return response()->json($service->startCheckout($request->user(), $plan), 201);
    }

    public function verify(Request $request, RazorpayService $razorpay, SubscriptionService $service)
    {
        $data = $request->validate([
            'razorpay_order_id' => ['required', 'string'],
            'razorpay_payment_id' => ['required', 'string'],
            'razorpay_signature' => ['required', 'string'],
        ]);
        // Authorization: the order must belong to the logged-in user. 
        Payment::where('razorpay_order_id', $data['razorpay_order_id'])->where('user_id', $request->user()->id)->firstOrFail();

        try {
            $razorpay->verifyPayment(
                $data['razorpay_order_id'],
                $data['razorpay_payment_id'],
                $data['razorpay_signature']
            );
        } catch (SignatureVerificationError $e) {
            return response()->json([
                'message' => 'Payment verification failed.'
            ], 422);
        }
        $service->activate(
            $data['razorpay_order_id'],
            $data['razorpay_payment_id'],
            $data['razorpay_signature']
        );
        return response()->json([
            'message' => 'Welcome to Inkwell Premium!',
            'user' => new UserResource($request->user()->fresh()),
        ]);
    }

    public function show(Request $request)
    {
        $user = $request->user();
        $current = $user->subscriptions()->with('plan')->where('status', 'active')->latest('ends_at')->first();
        return response()->json([
            'is_premium' => $user->hasActivePremium(),
            'expires_at' => $user->premium_expires_at,
            'plan' => $current?->plan?->name,
        ]);
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Services\RazorpayService;
use App\Services\SubscriptionService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Razorpay\Api\Errors\SignatureVerificationError;

class WebhookController extends Controller
{
    public function razorpay(Request $request, RazorpayService $razorpay, SubscriptionService $service)
    {
        // getContent() is the untouched raw body. Re-encoding the JSON would change bytes // and break the signature check. 
        $signature = (string) $request->header('X-Razorpay-Signature');

        try {
            $razorpay->verifyWebhook($request->getContent(), $signature);
        } catch (SignatureVerificationError $e) {
            Log::warning('Rejected Razorpay webhook with bad signature');
            return response()->json([
                'message' => 'Invalid signature'
            ], 400);
        }

        $event = $request->input('event');
        $entity = $request->input('payload.payment.entity', []);
        $orderId = $entity['order_id'] ?? '';

        if (in_array($event, ['payment.captured', 'order.paid'], true)) {
            $payment = Payment::where('razorpay_order_id', $orderId)->first();
            // Defence in depth: the paid amount must equal what WE charged. 
            if ($payment && (int) ($entity['amount'] ?? 0) === $payment->amount) {
                $service->activate($orderId, $entity['id']);
            } else {
                Log::warning('Razorpay webhook amount or order mismatch for ' . $orderId);
            }
        } elseif ($event === 'payment.failed') {
            $service->markFailed($orderId);
        }

        return response()->json(['status' => 'ok']); // always 200 quickly so Razorpay stops retrying 
    }
}

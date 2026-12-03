<?php

namespace App\Services;

use Razorpay\Api\Api;

class RazorpayService
{
    private Api $api;

    public function __construct()
    {
        $this->api = new Api(
            config('services.razorpay.key'),
            config('services.razorpay.secret')
        );
    }

    public function createOrder(int $amountPaise, string $receipt, array $notes = []): array
    {
        $order = $this->api->order->create([
            'receipt' => $receipt,
            'amount' => $amountPaise,
            'currency' => 'INR',
            'notes' => $notes,
        ]);
        return [
            'id' => $order['id'],
            'amount' => $order['amount'],
            'currency' => $order['currency']
        ];
    }
    /** Throws Razorpay\Api\Errors\SignatureVerificationError if the signature does not match. */
    public function verifyPayment(string $orderId, string $paymentId, string $signature): void
    {
        $this->api->utility->verifyPaymentSignature([
            'razorpay_order_id' => $orderId,
            'razorpay_payment_id' => $paymentId,
            'razorpay_signature' => $signature,
        ]);
    }

    /** Must receive the RAW request body, byte for byte. */ public function verifyWebhook(string $rawBody, string $signature): void
    {
        $this->api->utility->verifyWebhookSignature($rawBody, $signature, config('services.razorpay.webhook_secret'));
    }
}

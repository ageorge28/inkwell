<?php

namespace App\Console\Commands;

use App\Models\Subscription;
use App\Models\User;
use Illuminate\Console\Command;

class ExpireSubscriptions extends Command
{
    protected $signature = 'subscriptions:expire';

    protected $description = 'Mark lapsed premium members and subscriptions as expired';

    public function handle(): int
    {
        User::where('is_premium', true)->where('premium_expires_at', '<', now())->update(['is_premium' => false]);
        Subscription::where('status', 'active')->where('ends_at', '<', now())->update(['status' => 'expired']);
        return self::SUCCESS;
    }
}

<?php

namespace App\Console\Commands;

use App\Models\Story;
use Illuminate\Console\Command;

class PublishScheduledStories extends Command
{
    protected $signature = 'stories:publish-scheduled';
    protected $description = 'Publish stories whose scheduled time has arrived';
    public function handle(): int
    {
        $count = Story::where('status', 'scheduled')->where('published_at', '<=', now())->update(['status' => 'published']);
        $this->info('Published ' . $count . ' stories.');
        return self::SUCCESS;
    }
}

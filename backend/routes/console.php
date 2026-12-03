<?php

use Illuminate\Support\Facades\Schedule;

Schedule::command('stories:publish-scheduled')->everyMinute();
Schedule::command('subscriptions:expire')->hourly();

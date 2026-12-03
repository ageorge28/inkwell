<?php

namespace Database\Seeders;

use App\Models\Plan;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class PlanSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Plan::updateOrCreate(
            ['slug' => 'monthly'],
            [
                'name' => 'Monthly',
                'interval' => 'monthly',
                'amount' => 14900,
                'duration_days' => 30,
                'is_active' => true,
            ]
        );
        Plan::updateOrCreate(
            ['slug' => 'annual'],
            [
                'name' => 'Annual',
                'interval' => 'annual',
                'amount' => 149900,
                'duration_days' => 365,
                'is_active' => true,
            ]
        );
    }
}

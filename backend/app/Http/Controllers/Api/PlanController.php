<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use Illuminate\Http\Request;

class PlanController extends Controller
{
    public function index()
    {
        return Plan::where('is_active', true)
            ->orderBy('amount')
            ->get(['id', 'name', 'slug', 'interval', 'amount', 'duration_days']);
    }
}

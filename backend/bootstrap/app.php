<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        apiPrefix: env('API_PREFIX', 'api'), // 'api' locally, empty on Hostinger
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trustProxies(at: '*'); // hosting proxies terminate HTTPS for us    
        $middleware->alias([
            'optional.auth' => \App\Http\Middleware\OptionalAuth::class,
            'story.access' => \App\Http\Middleware\StoryAccess::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // This is an API: always answer errors with JSON, never HTML redirects. 
        $exceptions->shouldRenderJsonWhen(fn() => true);
    })->create();

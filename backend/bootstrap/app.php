<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',

        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'role' => \App\Http\Middleware\RoleMiddleware::class,
        ]);

        // --- AJOUTE CETTE PARTIE ICI POUR POSTMAN ---
        $middleware->validateCsrfTokens(except: [
            'admin/*',
            'rh/*',
            'manager/*',
            'conges/*',
            'attestations/*',
        ]);
        // --------------------------------------------
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();

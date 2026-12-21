<?php

use App\Models\Guide;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => is_file(public_path('reader.html'))
    ? response()->file(public_path('reader.html'))
    : redirect('http://127.0.0.1:5173/'));

Route::get('/api/guide', function () {
    return response()->json(
        Guide::where('edited', true)->get(['source', 'content'])->mapWithKeys(
            fn (Guide $row) => [$row->source => $row->content]
        )
    )->header('Cache-Control', 'no-store');
});

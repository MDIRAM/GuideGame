<?php
use App\Models\Submission;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/guide/feedback', function (Request $request) {
    abort_unless($request->isJson(), 415);
    $fields = $request->validate([
        'type'=>'required|in:request,report',
        'message'=>'required|string|min:3|max:1200',
        'path'=>['required','string','max:120','regex:~^#/[a-zA-Z0-9/_-]*$~'],
    ]);
    Submission::create($fields);
    return response()->json(['ok'=>true], 201);
})->middleware('throttle:6,1');

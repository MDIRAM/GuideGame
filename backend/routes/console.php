<?php

use App\Models\Guide;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;

Artisan::command('guides:sync', function () {
    $files = [
        'royal' => 'Kalender', 'contacts' => 'Confidant', 'strength' => 'Strength',
        'builds' => 'Build', 'extra' => 'Referensi',
        'wright' => 'Kasus', 'justice' => 'Kasus', 'trials' => 'Kasus',
    ];
    DB::transaction(function () use ($files) {
        foreach (['' => '', 'en/' => 'en-'] as $directory => $prefix) {
            foreach ($files as $file => $category) {
                $chapter = 'Velvet Room';
                $lines = file(base_path('../src/data/'.$directory.$file.'.txt'), FILE_IGNORE_NEW_LINES);
                $game = match ($file) {
                    'wright' => 'Ace Attorney',
                    'justice' => 'Justice for All',
                    'trials' => 'Trials and Tribulations',
                    default => 'Persona 5 Royal',
                };
                foreach ($lines as $index => $line) {
                    if (!$line || $line[0] === '@') {
                        continue;
                    }
                    $fields = explode('|', $line);
                    $kind = $category;
                    if ($line[0] === '#') {
                        $chapter = substr($fields[0], 1);
                        if ($file !== 'contacts') {
                            continue;
                        }
                        $kind = 'Lokasi';
                    }
                    $ref = $prefix.$file.'-'.$index;
                    $title = match ($kind) {
                        'Kalender' => $fields[0].' '.$chapter,
                        'Confidant' => $chapter.' rank '.$fields[0],
                        'Lokasi' => $chapter.' · '.$fields[1],
                        'Strength' => $fields[1].' · '.$fields[3],
                        default => $fields[0],
                    };
                    $entry = Guide::firstOrNew(['source' => $ref]);
                    if ($entry->edited) {
                        if ($entry->title !== $title || $entry->chapter !== $chapter) {
                            throw new RuntimeException("Periksa urutan entri $ref sebelum sinkronisasi.");
                        }
                        continue;
                    }
                    $data = [];
                    foreach ($fields as $i => $value) {
                        $data['v'.$i] = $value;
                    }
                    $entry->forceFill(compact('game', 'chapter', 'kind', 'title') + ['content' => $data, 'source' => $ref])->saveQuietly();
                }
            }
        }
    });
    $this->info(Guide::count().' entri tersedia.');
})->purpose('Impor teks panduan tanpa mengganti suntingan admin');

Artisan::command('guides:admin', function () {
    $email = $this->ask('Email');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $this->error('Email tidak valid.');
        return 1;
    }
    $password = $this->secret('Kata sandi baru, minimal 12 karakter');
    if (strlen($password ?? '') < 12) {
        $this->error('Kata sandi terlalu pendek.');
        return 1;
    }
    $user = new App\Models\User();
    $user->forceFill(['name' => 'Editor', 'email' => $email, 'password' => $password, 'is_admin' => true])->save();
    $this->info('Akun editor berhasil dibuat.');
})->purpose('Buat akun editor Guiding');

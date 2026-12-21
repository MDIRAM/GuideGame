<?php

use App\Models\Guide;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;

Artisan::command('guides:sync', function () {
    $files = [
        'royal' => 'Kalender', 'contacts' => 'Confidant', 'strength' => 'Strength',
        'builds' => 'Build', 'extra' => 'Referensi',
        'reload'=>'Walkthrough', 'golden'=>'Walkthrough', 'great'=>'Walkthrough', 'apollo'=>'Walkthrough',
        'dangan'=>'Walkthrough','zero'=>'Walkthrough','metaphor'=>'Walkthrough',
        'extras' => 'Ringkas', 'wright' => 'Kasus', 'justice' => 'Kasus', 'trials' => 'Kasus',
    ];
    DB::transaction(function () use ($files) {
        foreach (['' => '', 'en/' => 'en-'] as $directory => $prefix) {
            $books = [
                'royal' => ['Persona 5 Royal', 'royal.jpg'],
                'wright' => ['Phoenix Wright: Ace Attorney', 'phoenix.webp'],
                'justice' => ['Justice for All', 'justice.webp'],
                'trials' => ['Trials and Tribulations', 'trials.png'],
            ];
            foreach (file(base_path('../src/data/extras.txt'), FILE_IGNORE_NEW_LINES) as $line) {
                if (str_starts_with($line, '#')) {
                    [$slug, $name] = explode('|', substr($line, 1));
                    $books[$slug] = [$name, 'ref-'.$slug.'.jpg'];
                }
            }
            foreach ($books as $slug => [$name,$image]) {
                $ref = $prefix.'book-'.$slug;
                $entry = Guide::firstOrNew(['source' => $ref]);
                if (!$entry->exists) {
                    $entry->forceFill(['game'=>$name,'chapter'=>'Overview','title'=>$name,'kind'=>'Game','source'=>$ref,
                        'content'=>['v0'=>$slug,'v1'=>$name,'v2'=>'./art/'.$image,'v3'=>'2026-12-22','v4'=>'']])->saveQuietly();
                }
            }
            foreach ($files as $file => $category) {
                $chapter = 'Velvet Room';
                $lines = file(base_path('../src/data/'.$directory.$file.'.txt'), FILE_IGNORE_NEW_LINES);
                $game = match ($file) {
                    'wright' => 'Ace Attorney',
                    'justice' => 'Justice for All',
                    'trials' => 'Trials and Tribulations',
                    default => $books[$file][0] ?? 'Persona 5 Royal',
                };
                foreach ($lines as $index => $line) {
                    if (!$line || $line[0] === '@') {
                        continue;
                    }
                    $fields = explode('|', $line);
                    $kind = $category;
                    if ($file === 'extras' && $line[0] === '#') {
                        $game = $chapter = $fields[1];
                        continue;
                    }
                    if ($line[0] === '#' && in_array($file,['royal','wright','justice','trials'])) {
                        $chapter = substr($fields[0],1);
                        $ref = $prefix.$file.'-'.$index;
                        $entry = Guide::firstOrNew(['source'=>$ref]);
                        if (!$entry->edited) {
                            $entry->forceFill(['source'=>$ref,'game'=>$game,'chapter'=>$chapter,'title'=>$chapter,'kind'=>'Bab',
                                'content'=>['v0'=>$fields[0],'v1'=>$fields[1]??$chapter,'v2'=>$fields[2]??'']])->saveQuietly();
                        }
                        continue;
                    }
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
Artisan::command('guides:backup', function () {
    if (DB::getDriverName() !== 'sqlite') {
        throw new RuntimeException('Khusus database SQLite lokal.');
    }
    $dir = storage_path('backups');
    if (!is_dir($dir)) { mkdir($dir,0700,true); }
    $path = $dir.'/guiding-'.now()->format('Ymd-His-u').'.sqlite';
    DB::statement('VACUUM INTO ?', [$path]);
    $this->info($path);
});
Artisan::command('guides:export', function () {
    $dir = storage_path('backups');
    if (!is_dir($dir)) { mkdir($dir,0700,true); }
    $path = $dir.'/guides-'.now()->format('Ymd-His-u').'.json';
    file_put_contents($path,Guide::pluck('content','source')->toJson(JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT|JSON_THROW_ON_ERROR));
    $this->info($path);
});
Artisan::command('guides:import {file}', function () {
    $rows = json_decode(file_get_contents($this->argument('file')),true,512,JSON_THROW_ON_ERROR);
    if (!$rows || !is_array($rows)) throw new RuntimeException('File kosong');
    $this->call('guides:backup');
    DB::transaction(function () use ($rows) {
        foreach ($rows as $ref=>$values) {
            $row = Guide::whereSource($ref)->firstOrFail();
            $content = $row->content;
            if (($values['v0']??null)!==$content['v0']) throw new RuntimeException($ref);
            foreach ($row->fields() as $i=>$label) {
                $v=$values['v'.$i]??$content['v'.$i]??'';
                if (!is_string($v)||mb_strlen($v)>3000||preg_match('/[|\r\n]/',$v)||substr_count($v,'*')%2) throw new RuntimeException($ref);
                if (($content['v'.$i]??'')!==$v) $content['v'.$i]=$v;
            }
            if ($row->content!==$content) $row->update(['content'=>$content]);
        }
    });
    $this->info('Impor selesai');
});

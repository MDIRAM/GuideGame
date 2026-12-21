<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Guide extends Model
{
    protected $fillable = ['content'];

    protected function casts(): array
    {
        return ['content' => 'array', 'edited' => 'boolean'];
    }

    protected static function booted(): void
    {
        static::updating(function (Guide $guide) {
            if ($guide->isDirty('content')) {
                $guide->edited = true;
            }
        });
    }

    public function fields(): array
    {
        $columns = match ($this->kind) {
            'Kalender' => [1 => 'Daytime / After School', 2 => 'Evening', 3 => 'Jawaban kelas', 6 => 'Petunjuk lokasi'],
            'Confidant' => [1 => 'Urutan jawaban', 2 => 'Penjelasan', 3 => 'Teman', 4 => 'Romantis'],
            'Lokasi' => [2 => 'Lokasi', 3 => 'Syarat dan catatan'],
            'Strength' => [5 => 'Metode', 6 => 'Panduan fusion'],
            default => [1 => 'Petunjuk'],
        };

        if (in_array($this->kind, ['Kasus', 'Build', 'Referensi'])) {
            foreach ($this->content as $key => $value) {
                $i = (int) substr($key, 1);
                if ($i >= 2) {
                    $columns[$i] = str_starts_with($value, '!') ? 'Catatan tambahan' : 'Bagian '.($i - 1);
                }
            }
        }
        if ($this->kind === 'Confidant' && !isset($this->content['v3'])) {
            unset($columns[3], $columns[4]);
        }
        return $columns;
    }
}

<?php
namespace App\Filament\Resources;
use App\Models\Submission;
use Filament\Resources\Resource;
use Filament\Tables\Table;
use Filament\Tables\Columns\{TextColumn,ToggleColumn};
class SubmissionResource extends Resource {
 protected static ?string $model = Submission::class;
 protected static ?string $pluralModelLabel='Masukan';
 public static function table(Table $table):Table {
    return $table->defaultSort('id','desc')->columns([
        TextColumn::make('type')->label('Jenis')->badge(),
        TextColumn::make('path')->label('Halaman')->searchable(),
        TextColumn::make('message')->label('Pesan')->wrap()->searchable(),
        TextColumn::make('created_at')->since(),
        ToggleColumn::make('resolved')->label('Selesai'),
    ]);
 }
 public static function getPages():array {return ['index'=>Pages\Submissions::route('/')];}
}

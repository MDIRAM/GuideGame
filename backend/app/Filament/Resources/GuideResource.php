<?php

namespace App\Filament\Resources;

use App\Filament\Resources\Pages\ManageGuides;
use App\Models\Guide;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Select;
use Filament\Resources\Resource;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class GuideResource extends Resource
{
    protected static ?string $model = Guide::class;
    protected static ?string $recordTitleAttribute = 'title';
    protected static ?string $modelLabel = 'panduan';
    protected static ?string $pluralModelLabel = 'Panduan';

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('id')
            ->description('Cari nama saksi, tanggal, atau kata dalam panduan. Perubahan tampil setelah halaman pembaca dimuat ulang.')
            ->columns([
                TextColumn::make('source')->label('Bahasa')->badge()
                    ->formatStateUsing(fn (string $state) => str_starts_with($state, 'en-') ? 'EN' : 'ID'),
                TextColumn::make('game')->searchable()->sortable()->badge(),
                TextColumn::make('chapter')->label('Bab')->wrap()->searchable()->sortable(),
                TextColumn::make('title')->label('Entri')->wrap()->searchable(['title', 'content']),
                TextColumn::make('kind')->label('Jenis')->badge()->color('gray'),
                TextColumn::make('updated_at')->label('Diperbarui')->since()->sortable(),
            ])
            ->filters([
                SelectFilter::make('language')->label('Bahasa')->options(['id' => 'Indonesia', 'en' => 'English'])
                    ->query(function ($query, array $data) {
                        $language = $data['value'] ?? null;
                        return $language ? $query->where('source', $language === 'en' ? 'like' : 'not like', 'en-%') : $query;
                    }),
                SelectFilter::make('game')->options(fn () => Guide::distinct()->pluck('game', 'game')->all()),
                SelectFilter::make('kind')->label('Jenis')->options(fn () => Guide::distinct()->pluck('kind', 'kind')->all()),
                SelectFilter::make('edited')->label('Status')->options([0 => 'Bawaan', 1 => 'Disunting']),
            ])
            ->recordActions([
                EditAction::make()
                    ->label('Sunting')
                    ->modalHeading(fn (Guide $record) => (str_starts_with($record->source, 'en-') ? 'EN · ' : 'ID · ').$record->title)
                    ->modalDescription('Apit kata dengan sepasang tanda * untuk menebalkan. Pertahankan tanda ! di awal catatan. Dalam urutan dialog, gunakan 1–3, tanda minus untuk bebas, atau x untuk petunjuk teks.')
                    ->schema(function (Guide $record) {
                        $inputs = [];
                        foreach ($record->fields() as $i => $label) {
                            if ($record->kind === 'Game' && $i === 2) {
                                $choices = [];
                                foreach (glob(base_path('../public/art/*.{webp,png,jpg}'), GLOB_BRACE) as $image) {
                                    $choices['./art/'.basename($image)] = basename($image);
                                }
                                $inputs[] = Select::make('content.v2')->label($label)->options($choices)->searchable()->required();
                                continue;
                            }
                            $input = Textarea::make('content.v'.$i)->label($label)->rows(2)->autosize()
                                ->required(match ($record->kind) {'Kalender' => $i === 1, 'Game' => $i !== 4, 'Bab' => $i === 1, default => true})
                                ->maxLength(3000)
                                ->rules(['regex:/^[^|\r\n]*$/u']);
                            if ($record->kind === 'Confidant' && $i === 1) {
                                $input->regex('/^(x|[123-]+)$/');
                            }
                            $inputs[] = $input;
                        }
                        return $inputs;
                    })
                    ->using(function (Guide $record, array $data): Guide {
                        $values = $record->content;
                        foreach ($record->fields() as $i => $label) {
                            $values['v'.$i] = $data['content']['v'.$i] ?? '';
                        }
                        $record->update(['content' => $values]);
                        return $record;
                    })
                    ->modalSubmitActionLabel('Simpan perubahan')
                    ->successNotificationTitle('Panduan diperbarui'),
            ]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageGuides::route('/')];
    }
}

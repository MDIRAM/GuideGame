<?php

namespace App\Filament\Resources\Pages;

use App\Filament\Resources\GuideResource;
use Filament\Actions\Action;
use Filament\Resources\Pages\ManageRecords;

class ManageGuides extends ManageRecords
{
    protected static string $resource = GuideResource::class;

    protected function getHeaderActions(): array
    {
        return [Action::make('reader')->label('Buka web')->url('/')->openUrlInNewTab()];
    }
}

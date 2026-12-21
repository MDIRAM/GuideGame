<?php

namespace Tests\Unit;

use App\Models\Guide;
use PHPUnit\Framework\TestCase;

class ExampleTest extends TestCase
{
    public function test_calendar_editor_protects_date_and_confidant_keys(): void
    {
        $guide = new Guide();
        $guide->kind = 'Kalender';
        $this->assertSame([1, 2, 3, 6], array_keys($guide->fields()));
    }
}

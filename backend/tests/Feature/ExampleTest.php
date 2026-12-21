<?php

namespace Tests\Feature;

use App\Models\Guide;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_feedback_is_private(): void
    {
        $url = '/api/guide/feedback';
        $this->postJson($url, [])->assertUnprocessable();
        $input = ['type'=>'report','path'=>'#/royal/0','message'=>'Check this date'];
        $this->postJson($url, $input)->assertCreated();
        $this->assertDatabaseHas('submissions', $input);
        $this->getJson('/api/guide')->assertExactJson([]);
        $this->get('/admin/submissions')->assertRedirect('/admin/login');
        $this->actingAs(User::factory()->create(['is_admin'=>true]))->get('/admin/submissions')->assertOk();
    }

    public function test_only_admin_can_edit(): void
    {
        $this->get('/admin/guides')->assertRedirect('/admin/login');
        $user = User::factory()->create();
        $this->actingAs($user)->get('/admin/guides')->assertForbidden();
        $user->forceFill(['is_admin' => true])->save();
        $this->actingAs($user)->get('/admin/guides')->assertOk();
    }

    public function test_text_sync_preserves_edits_and_api_exposes_only_content(): void
    {
        $this->artisan('guides:sync')->assertExitCode(0);
        foreach (['like', 'not like'] as $operator) {
            $rows = Guide::where('source', $operator, 'en-%');
            $this->assertSame(269, (clone $rows)->where('kind', 'Kalender')->count());
            $this->assertSame(294, (clone $rows)->where('kind', 'Kasus')->count());
        }
        $this->getJson('/api/guide')->assertExactJson([]);
        $row = Guide::where('source', 'royal-1')->firstOrFail();
        $row->update(['content' => array_replace($row->content, ['v1' => 'Ingat rute'])]);
        $this->artisan('guides:sync')->assertExitCode(0);
        $this->getJson('/api/guide')->assertExactJson(['royal-1' => $row->content]);
        $english = Guide::where('source', 'en-royal-1')->firstOrFail();
        $this->assertStringContainsString('Clean the attic', $english->content['v1']);
        $english->update(['content' => array_replace($english->content, ['v1' => 'Follow the signs'])]);
        $this->artisan('guides:sync')->assertExitCode(0);
        $this->getJson('/api/guide')->assertExactJson(['royal-1' => $row->content, 'en-royal-1' => $english->content]);
        $this->postJson('/api/guide', ['content' => []])->assertStatus(405);
    }
}

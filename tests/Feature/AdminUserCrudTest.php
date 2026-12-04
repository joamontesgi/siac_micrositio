<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminUserCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_update_and_delete_users(): void
    {
        $admin = User::factory()->create(['email' => 'admin@test.unal.edu.co']);
        $target = User::factory()->create(['email' => 'otro@test.unal.edu.co']);

        $this->actingAs($admin)
            ->get(route('admin.users.index'))
            ->assertOk()
            ->assertSee('otro@test.unal.edu.co', false);

        $this->actingAs($admin)
            ->post(route('admin.users.store'), [
                'name' => 'Nuevo Usuario',
                'email' => 'nuevo@test.unal.edu.co',
                'password' => 'clave-segura',
                'password_confirmation' => 'clave-segura',
            ])
            ->assertRedirect(route('admin.users.index'));

        $this->assertDatabaseHas('users', ['email' => 'nuevo@test.unal.edu.co']);

        $this->actingAs($admin)
            ->put(route('admin.users.update', $target), [
                'name' => 'Nombre actualizado',
                'email' => 'renombrado@test.unal.edu.co',
                'password' => '',
                'password_confirmation' => '',
            ])
            ->assertRedirect(route('admin.users.index'));

        $this->assertDatabaseHas('users', ['email' => 'renombrado@test.unal.edu.co']);

        $this->actingAs($admin)
            ->delete(route('admin.users.destroy', $target))
            ->assertRedirect(route('admin.users.index'));

        $this->assertDatabaseMissing('users', ['email' => 'renombrado@test.unal.edu.co']);
    }

    public function test_admin_cannot_delete_own_account(): void
    {
        $admin = User::factory()->create();

        $this->actingAs($admin)
            ->delete(route('admin.users.destroy', $admin))
            ->assertRedirect(route('admin.users.index'));

        $this->assertDatabaseHas('users', ['id' => $admin->id]);
    }
}
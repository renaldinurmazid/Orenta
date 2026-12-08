<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class AdminApiTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    public function test_an_admin_signs_in_and_out_with_a_token(): void
    {
        $admin = $this->makeAdmin();

        $token = $this->login('  Admin@Orenta.test ')->assertOk()->json('token');
        $this->withToken($token)->getJson(route('api.admin.me'))->assertOk()->assertJsonPath('user.id', $admin->id);

        $this->withToken($token)->postJson(route('api.admin.logout'))->assertNoContent();
        $this->assertSame(0, $admin->tokens()->count());
    }

    public function test_merchant_accounts_and_wrong_passwords_get_no_token(): void
    {
        $merchant = User::factory()->create();

        $this->login($merchant->email)->assertJsonValidationErrors('email');
        $this->login($merchant->phone)->assertJsonValidationErrors('email');
        $this->login($this->makeAdmin()->email, 'salah')->assertJsonValidationErrors('email');
        $this->assertSame(0, DB::table('personal_access_tokens')->count());
    }

    public function test_the_web_session_guests_and_user_tokens_cannot_use_the_api(): void
    {
        $this->getJson(route('api.admin.tenants.index'))->assertUnauthorized();
        $this->actingAs(User::factory()->create(), 'web')->getJson(route('api.admin.tenants.index'))->assertUnauthorized();
        $this->get('/admin/tenants')->assertNotFound();

        // Even a well-formed token is refused when its owner is not an admin.
        $secret = Str::random(40);
        $id = DB::table('personal_access_tokens')->insertGetId([
            'tokenable_type' => User::class, 'tokenable_id' => User::factory()->create()->id,
            'name' => 'x', 'token' => hash('sha256', $secret), 'abilities' => '["*"]',
        ]);
        $this->app['auth']->forgetGuards();
        $this->withToken("{$id}|{$secret}")->getJson(route('api.admin.tenants.index'))->assertUnauthorized();
    }

    public function test_tokens_expire_and_die_with_the_password(): void
    {
        $admin = $this->makeAdmin();
        $expired = $this->login($admin->email)->json('token');
        $this->travel(9)->hours();
        $this->withToken($expired)->getJson(route('api.admin.me'))->assertUnauthorized();

        $this->login($admin->email)->assertOk();
        $admin->update(['password' => 'kata-sandi-baru']);
        $this->assertSame(0, $admin->tokens()->count());
    }

    public function test_admin_actions_are_logged_against_the_admin_not_a_user(): void
    {
        $tenant = $this->makeTenant();
        // Same primary key in both tables: the trail must not mix them up.
        $this->makeMember($tenant);
        $admin = $this->makeAdmin();
        $token = $this->login($admin->email)->json('token');

        $this->withToken($token)->patchJson(route('api.admin.tenants.update', $tenant), ['status' => 'inactive', 'store_code' => $tenant->store_code])->assertOk();

        $log = AuditLog::query()->where('action', 'tenant.updated_by_super_admin')->sole();
        $this->assertSame($admin->id, $log->actor_admin_id);
        $this->assertNull($log->actor_user_id);
        $this->withToken($token)->getJson(route('api.admin.audit-logs.index'))->assertJsonPath('logs.data.0.actor', $admin->name);
    }

    public function test_sign_in_is_rate_limited(): void
    {
        foreach (range(1, 5) as $attempt) {
            $this->login('siapa@orenta.test', 'salah')->assertUnprocessable();
        }

        $this->login('SIAPA@orenta.test', 'salah')->assertTooManyRequests();
    }

    public function test_an_admin_can_be_created_from_the_command_line(): void
    {
        $this->artisan('admin:create')
            ->expectsQuestion('Email', 'Operator@Orenta.test')
            ->expectsQuestion('Nama', 'Operator')
            ->expectsQuestion('Kata sandi', 'kata-sandi-panjang-1')
            ->assertSuccessful();

        $this->login('operator@orenta.test', 'kata-sandi-panjang-1')->assertOk();
    }

    private function login(string $email, string $password = 'password'): TestResponse
    {
        $this->app['auth']->forgetGuards();

        return $this->postJson(route('api.admin.login'), ['email' => $email, 'password' => $password]);
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Enums\MessageStatus;
use App\Http\Controllers\Controller;
use App\Models\Tenant;
use App\Models\WhatsappMessage;
use App\Services\AuditLogger;
use App\Services\Whatsapp\WhatsappService;
use App\Support\Present;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Delivery monitoring. Message bodies are never sent to the admin app (they
 * carry customer links) and recipient numbers are masked.
 */
class WhatsappMessageController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate(['status' => ['nullable', Rule::enum(MessageStatus::class)]]);
        $counts = WhatsappMessage::query()->toBase()->selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total', 'status');

        $page = WhatsappMessage::query()
            ->when($filters['status'] ?? null, fn (Builder $q, string $status) => $q->where('status', $status))
            ->latest('id')->paginate(20);
        $stores = Tenant::query()->whereIn('id', $page->getCollection()->pluck('tenant_id'))->pluck('name', 'id');

        return response()->json([
            'statuses' => collect(MessageStatus::cases())->map(fn (MessageStatus $s) => [
                'value' => $s->value, 'label' => $s->label(), 'total' => (int) ($counts[$s->value] ?? 0),
            ])->all(),
            'messages' => $page->through(fn (WhatsappMessage $m) => [
                'id' => $m->id,
                'store' => ['id' => $m->tenant_id, 'name' => $stores[$m->tenant_id] ?? '-'],
                'template' => $m->template,
                'recipient' => substr($m->recipient, 0, 4).'••••'.substr($m->recipient, -3),
                'status' => $m->status->value,
                'status_label' => $m->status->label(),
                'attempts' => $m->attempts,
                'error' => $m->last_error,
                'created_at' => Present::platformTime($m->getAttribute('created_at')),
                'sent_at' => Present::platformTime($m->sent_at),
            ]),
        ]);
    }

    public function retry(Request $request, WhatsappMessage $message, WhatsappService $whatsapp, AuditLogger $audit): JsonResponse
    {
        if ($message->status !== MessageStatus::Failed) {
            return response()->json(['message' => 'Hanya pesan yang gagal yang bisa dikirim ulang.'], 422);
        }

        $whatsapp->retry($message);
        $audit->record('whatsapp.retried', $message, ['template' => $message->template], $request->user());

        return response()->json(['message' => 'Pesan masuk antrean lagi.']);
    }
}

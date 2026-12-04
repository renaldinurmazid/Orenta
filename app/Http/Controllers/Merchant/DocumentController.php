<?php

namespace App\Http\Controllers\Merchant;

use App\Enums\ReviewStatus;
use App\Http\Controllers\Controller;
use App\Models\CustomerDocument;
use App\Services\AuditLogger;
use App\Services\DocumentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DocumentController extends Controller
{
    public function __construct(
        private readonly DocumentService $documents,
        private readonly AuditLogger $audit,
    ) {}

    public function show(Request $request, CustomerDocument $document): StreamedResponse
    {
        $this->audit->record('document.viewed', $document, ['type' => $document->document_type->value], $request->user());

        return $this->documents->stream($document);
    }

    public function review(Request $request, CustomerDocument $document): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in([ReviewStatus::Approved->value, ReviewStatus::Rejected->value, ReviewStatus::NeedsRevision->value])],
            'note' => ['nullable', 'string', 'max:255'],
        ]);

        $this->documents->review($document, ReviewStatus::from($data['status']), $data['note'] ?? null, $request->user());

        $this->flash('success', 'Review dokumen disimpan.');

        return back();
    }
}

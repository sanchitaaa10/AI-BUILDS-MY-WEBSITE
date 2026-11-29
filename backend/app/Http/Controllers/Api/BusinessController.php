<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Business;
use App\Models\BusinessSocialLink;
use App\Models\UploadedDocument;
use App\Models\ExtractedDocument;
use App\Models\ResearchSource;
use App\Models\BusinessFact;
use App\Models\FactConflict;
use App\Models\ClarificationQuestion;
use App\Services\DocumentExtractionService;
use App\Services\BusinessResearchService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class BusinessController extends Controller
{
    public function index(Request $request)
    {
        $businesses = Business::where('user_id', $request->user()->id)
            ->with(['socialLinks', 'uploadedDocuments.extractedDocument', 'websites'])
            ->latest()
            ->get();

        return response()->json(['businesses' => $businesses]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'city' => 'required|string|max:100',
            'address' => 'nullable|string',
            'description' => 'nullable|string',
            'phone' => 'nullable|string',
            'email' => 'nullable|email',
            'website_url' => 'nullable|url',
            'google_business_url' => 'nullable|url',
            'social_links' => 'nullable|array',
        ]);

        $business = Business::create([
            'user_id' => $request->user()->id,
            'name' => $validated['name'],
            'category' => $validated['category'],
            'city' => $validated['city'],
            'address' => $validated['address'] ?? null,
            'description' => $validated['description'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'email' => $validated['email'] ?? null,
            'website_url' => $validated['website_url'] ?? null,
            'google_business_url' => $validated['google_business_url'] ?? null,
            'status' => 'draft',
        ]);

        if (!empty($validated['social_links'])) {
            foreach ($validated['social_links'] as $link) {
                if (!empty($link['url'])) {
                    BusinessSocialLink::create([
                        'business_id' => $business->id,
                        'platform' => $link['platform'] ?? 'Social',
                        'url' => $link['url'],
                        'is_accessible' => true,
                    ]);
                }
            }
        }

        return response()->json([
            'message' => 'Business created successfully',
            'business' => $business->load('socialLinks'),
        ], 201);
    }

    public function show(Request $request, $id)
    {
        $business = Business::where('id', $id)
            ->with([
                'socialLinks',
                'uploadedDocuments.extractedDocument',
                'researchSources',
                'facts',
                'conflicts',
                'clarificationQuestions',
                'websites.sections',
            ])
            ->firstOrFail();

        if ($business->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized access to business'], 403);
        }

        return response()->json(['business' => $business]);
    }

    public function uploadDocument(Request $request, $id)
    {
        $business = Business::where('user_id', $request->user()->id)
            ->where('id', $id)
            ->firstOrFail();

        $request->validate([
            'document' => 'required|file|max:15360', // 15MB limit
        ]);

        $file = $request->file('document');
        $originalFilename = $file->getClientOriginalName();
        $mimeType = $file->getClientMimeType() ?: 'application/octet-stream';
        $fileSize = $file->getSize();

        $storedPath = $file->store('public/documents');
        $absolutePath = Storage::path($storedPath);

        $uploadedDoc = UploadedDocument::create([
            'business_id' => $business->id,
            'original_filename' => $originalFilename,
            'stored_path' => $storedPath,
            'mime_type' => $mimeType,
            'file_size' => $fileSize,
            'document_type' => 'general',
            'extraction_status' => 'completed',
        ]);

        // Process text extraction & entity extraction
        $extracted = DocumentExtractionService::extract($absolutePath, $originalFilename, $mimeType);

        ExtractedDocument::create([
            'uploaded_document_id' => $uploadedDoc->id,
            'business_id' => $business->id,
            'raw_text' => $extracted['rawText'],
            'extracted_entities' => $extracted['extractedEntities'],
            'page_count' => $extracted['pageCount'],
        ]);

        return response()->json([
            'message' => 'Document uploaded and analyzed successfully',
            'document' => $uploadedDoc->load('extractedDocument'),
        ], 201);
    }

    public function conductResearch(Request $request, $id, BusinessResearchService $researchService)
    {
        $business = Business::where('user_id', $request->user()->id)
            ->where('id', $id)
            ->with(['socialLinks', 'uploadedDocuments.extractedDocument'])
            ->firstOrFail();

        $result = $researchService->conductResearch($business->toArray());

        // Save research sources
        foreach ($result['sources'] as $src) {
            ResearchSource::create([
                'business_id' => $business->id,
                'source_url' => $src['source_url'] ?? null,
                'source_type' => $src['source_type'] ?? 'search_engine',
                'title' => $src['title'] ?? null,
                'retrieved_content' => $src['retrieved_content'] ?? '',
                'verification_status' => $src['verification_status'] ?? 'verified',
            ]);
        }

        // Save discovered facts
        foreach ($result['discoveredFacts'] as $fact) {
            BusinessFact::create([
                'business_id' => $business->id,
                'fact_key' => $fact['fact_key'],
                'fact_value' => $fact['fact_value'],
                'confidence_level' => $fact['confidence_level'] ?? 'owner_provided',
                'is_confirmed_by_owner' => $fact['is_confirmed_by_owner'] ?? true,
            ]);
        }

        // Save conflicts
        foreach ($result['conflicts'] as $c) {
            FactConflict::create([
                'business_id' => $business->id,
                'field_name' => $c['field_name'],
                'value_a' => $c['value_a'],
                'source_a_description' => $c['source_a_description'],
                'value_b' => $c['value_b'],
                'source_b_description' => $c['source_b_description'],
                'resolution_status' => 'pending',
            ]);
        }

        // Save clarification questions
        foreach ($result['clarificationQuestions'] as $q) {
            ClarificationQuestion::create([
                'business_id' => $business->id,
                'category' => $q['category'],
                'question' => $q['question'],
                'options' => $q['options'] ?? [],
                'is_answered' => false,
            ]);
        }

        $business->update(['status' => 'researched']);

        return response()->json([
            'message' => 'Research completed',
            'research' => $result,
        ]);
    }

    public function getConflicts(Request $request, $id)
    {
        $business = Business::where('user_id', $request->user()->id)
            ->where('id', $id)
            ->firstOrFail();

        $conflicts = FactConflict::where('business_id', $business->id)->get();

        return response()->json(['conflicts' => $conflicts]);
    }

    public function resolveConflict(Request $request, $id)
    {
        $conflict = FactConflict::findOrFail($id);
        $business = Business::where('user_id', $request->user()->id)
            ->where('id', $conflict->business_id)
            ->firstOrFail();

        $validated = $request->validate([
            'resolved_value' => 'required|string',
        ]);

        $conflict->update([
            'resolution_status' => 'resolved',
            'resolved_value' => $validated['resolved_value'],
        ]);

        // Update the business record if it resolves phone or address
        if ($conflict->field_name === 'phone') {
            $business->update(['phone' => $validated['resolved_value']]);
        } elseif ($conflict->field_name === 'address') {
            $business->update(['address' => $validated['resolved_value']]);
        }

        return response()->json([
            'message' => 'Conflict resolved successfully',
            'conflict' => $conflict,
        ]);
    }
}

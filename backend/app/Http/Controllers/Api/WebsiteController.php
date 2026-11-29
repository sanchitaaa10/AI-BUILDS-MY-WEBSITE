<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Business;
use App\Models\Website;
use App\Models\WebsiteSection;
use App\Models\WebsiteVersion;
use App\Models\WebsiteTheme;
use App\Models\PublishingLog;
use App\Services\GeminiService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class WebsiteController extends Controller
{
    public function index(Request $request)
    {
        $websites = Website::where('user_id', $request->user()->id)
            ->with(['business', 'sections', 'versions'])
            ->latest()
            ->get();

        return response()->json(['websites' => $websites]);
    }

    public function generate(Request $request, $businessId, GeminiService $gemini)
    {
        $business = Business::where('user_id', $request->user()->id)
            ->where('id', $businessId)
            ->with(['socialLinks', 'uploadedDocuments.extractedDocument', 'researchSources', 'facts'])
            ->firstOrFail();

        $researchData = [
            'sources' => $business->researchSources->toArray(),
            'discoveredFacts' => $business->facts->toArray(),
        ];

        $extractedDocs = $business->uploadedDocuments->map(fn($d) => $d->extractedDocument ? $d->extractedDocument->toArray() : [])->toArray();

        // Generate full structured website content
        $generated = $gemini->generateWebsite($business->toArray(), $researchData, $extractedDocs);

        $slug = Str::slug($business->name) . '-' . strtolower(Str::random(5));

        $website = Website::create([
            'business_id' => $business->id,
            'user_id' => $request->user()->id,
            'theme_slug' => $generated['theme']['recommended_slug'] ?? 'modern-business',
            'title' => $generated['business']['name'] ?? $business->name,
            'slug' => $slug,
            'status' => 'draft',
            'navigation' => $generated['navigation'] ?? [],
            'seo_metadata' => $generated['seo'] ?? [],
        ]);

        foreach ($generated['sections'] as $idx => $sec) {
            WebsiteSection::create([
                'website_id' => $website->id,
                'section_id' => $sec['section_id'] ?? "section-{$idx}",
                'section_type' => $sec['section_type'] ?? 'about',
                'heading' => $sec['heading'] ?? '',
                'subheading' => $sec['subheading'] ?? null,
                'content' => $sec['content'] ?? '',
                'cta' => $sec['cta'] ?? null,
                'media' => $sec['media'] ?? null,
                'items' => $sec['items'] ?? [],
                'design_config' => $sec['design_config'] ?? [],
                'source_citations' => $sec['source_citations'] ?? [],
                'order_index' => $idx,
                'is_visible' => true,
            ]);
        }

        // Snapshot initial version
        WebsiteVersion::create([
            'website_id' => $website->id,
            'version_number' => 1,
            'change_summary' => 'Initial AI-generated website version',
            'snapshot_data' => $website->load('sections')->toArray(),
            'created_by' => $request->user()->id,
        ]);

        $business->update(['status' => 'ready']);

        return response()->json([
            'message' => 'Website generated successfully',
            'website' => $website->load(['sections', 'versions', 'business']),
        ], 201);
    }

    public function show(Request $request, $id)
    {
        $website = Website::where('user_id', $request->user()->id)
            ->where('id', $id)
            ->with(['business', 'sections', 'versions'])
            ->firstOrFail();

        return response()->json(['website' => $website]);
    }

    public function update(Request $request, $id)
    {
        $website = Website::where('user_id', $request->user()->id)
            ->where('id', $id)
            ->firstOrFail();

        $validated = $request->validate([
            'title' => 'sometimes|string',
            'theme_slug' => 'sometimes|string',
            'status' => 'sometimes|string',
            'sections' => 'sometimes|array',
        ]);

        $website->update($request->only(['title', 'theme_slug', 'status']));

        if (!empty($validated['sections'])) {
            foreach ($validated['sections'] as $secData) {
                if (!empty($secData['id'])) {
                    WebsiteSection::where('id', $secData['id'])
                        ->where('website_id', $website->id)
                        ->update([
                            'heading' => $secData['heading'] ?? null,
                            'subheading' => $secData['subheading'] ?? null,
                            'content' => $secData['content'] ?? null,
                            'cta' => $secData['cta'] ?? null,
                            'items' => $secData['items'] ?? null,
                            'order_index' => $secData['order_index'] ?? 0,
                            'is_visible' => $secData['is_visible'] ?? true,
                        ]);
                }
            }
        }

        // Record a new snapshot version
        $nextVersion = ($website->versions()->max('version_number') ?? 1) + 1;
        WebsiteVersion::create([
            'website_id' => $website->id,
            'version_number' => $nextVersion,
            'change_summary' => 'Owner updated sections / settings',
            'snapshot_data' => $website->load('sections')->toArray(),
            'created_by' => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'Website updated successfully',
            'website' => $website->load(['sections', 'versions']),
        ]);
    }

    public function updateSection(Request $request, $sectionId)
    {
        $section = WebsiteSection::findOrFail($sectionId);
        $website = Website::where('user_id', $request->user()->id)
            ->where('id', $section->website_id)
            ->firstOrFail();

        $validated = $request->validate([
            'heading' => 'nullable|string',
            'subheading' => 'nullable|string',
            'content' => 'nullable|string',
            'cta' => 'nullable|array',
            'items' => 'nullable|array',
            'is_visible' => 'nullable|boolean',
        ]);

        $section->update($validated);

        return response()->json([
            'message' => 'Section updated successfully',
            'section' => $section,
        ]);
    }

    public function regenerateSection(Request $request, $sectionId, GeminiService $gemini)
    {
        $section = WebsiteSection::findOrFail($sectionId);
        $website = Website::where('user_id', $request->user()->id)
            ->where('id', $section->website_id)
            ->with('business')
            ->firstOrFail();

        $validated = $request->validate([
            'directive' => 'required|string',
        ]);

        $regenerated = $gemini->regenerateSection($section->toArray(), $validated['directive'], $website->business->toArray());

        $section->update([
            'heading' => $regenerated['heading'] ?? $section->heading,
            'subheading' => $regenerated['subheading'] ?? $section->subheading,
            'content' => $regenerated['content'] ?? $section->content,
            'cta' => $regenerated['cta'] ?? $section->cta,
            'items' => $regenerated['items'] ?? $section->items,
        ]);

        // Create snapshot
        $nextVersion = ($website->versions()->max('version_number') ?? 1) + 1;
        WebsiteVersion::create([
            'website_id' => $website->id,
            'version_number' => $nextVersion,
            'change_summary' => "AI refined {$section->section_type} section ('{$validated['directive']}')",
            'snapshot_data' => $website->load('sections')->toArray(),
            'created_by' => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'Section regenerated successfully',
            'section' => $section,
            'website' => $website->load(['sections', 'versions']),
        ]);
    }

    public function publish(Request $request, $id)
    {
        $website = Website::where('user_id', $request->user()->id)
            ->where('id', $id)
            ->firstOrFail();

        $publicUrl = config('app.url') . "/sites/" . $website->slug;

        $website->update([
            'status' => 'published',
            'published_at' => now(),
        ]);

        PublishingLog::create([
            'website_id' => $website->id,
            'action' => 'publish',
            'public_url' => $publicUrl,
            'performed_by' => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'Website published successfully',
            'website' => $website,
            'public_url' => $publicUrl,
        ]);
    }

    public function unpublish(Request $request, $id)
    {
        $website = Website::where('user_id', $request->user()->id)
            ->where('id', $id)
            ->firstOrFail();

        $website->update([
            'status' => 'draft',
        ]);

        PublishingLog::create([
            'website_id' => $website->id,
            'action' => 'unpublish',
            'public_url' => config('app.url') . "/sites/" . $website->slug,
            'performed_by' => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'Website unpublished',
            'website' => $website,
        ]);
    }

    public function restoreVersion(Request $request, $id, $versionId)
    {
        $website = Website::where('user_id', $request->user()->id)
            ->where('id', $id)
            ->firstOrFail();

        $version = WebsiteVersion::where('website_id', $website->id)
            ->where('id', $versionId)
            ->firstOrFail();

        $snapshot = $version->snapshot_data;

        if (!empty($snapshot['sections'])) {
            WebsiteSection::where('website_id', $website->id)->delete();
            foreach ($snapshot['sections'] as $sec) {
                WebsiteSection::create([
                    'website_id' => $website->id,
                    'section_id' => $sec['section_id'] ?? 'sec',
                    'section_type' => $sec['section_type'] ?? 'about',
                    'heading' => $sec['heading'] ?? null,
                    'subheading' => $sec['subheading'] ?? null,
                    'content' => $sec['content'] ?? null,
                    'cta' => $sec['cta'] ?? null,
                    'media' => $sec['media'] ?? null,
                    'items' => $sec['items'] ?? null,
                    'design_config' => $sec['design_config'] ?? null,
                    'source_citations' => $sec['source_citations'] ?? null,
                    'order_index' => $sec['order_index'] ?? 0,
                    'is_visible' => $sec['is_visible'] ?? true,
                ]);
            }
        }

        return response()->json([
            'message' => "Restored version {$version->version_number}",
            'website' => $website->load(['sections', 'versions']),
        ]);
    }

    public function publicShow($slug)
    {
        $website = Website::where('slug', $slug)
            ->with(['business.socialLinks', 'sections'])
            ->firstOrFail();

        return response()->json(['website' => $website]);
    }
}

<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class GeminiService
{
    protected ?string $apiKey;
    protected string $model;

    public function __construct()
    {
        $this->apiKey = config('services.gemini.api_key', env('GEMINI_API_KEY'));
        $this->model = config('services.gemini.model', env('GEMINI_MODEL', 'gemini-1.5-flash'));
    }

    public function generateWebsite(array $business, array $researchData = [], array $extractedDocs = []): array
    {
        if (empty($this->apiKey)) {
            return $this->generateDeterministicWebsite($business, $researchData, $extractedDocs);
        }

        try {
            $promptPayload = $this->buildPromptPayload($business, $researchData, $extractedDocs);
            $systemPrompt = $this->getFullWebsiteSystemPrompt();

            $url = "https://generativelanguage.googleapis.com/v1beta/models/{$this->model}:generateContent?key={$this->apiKey}";
            $response = Http::timeout(25)->post($url, [
                'contents' => [
                    [
                        'parts' => [
                            ['text' => "{$systemPrompt}\n\nEvidence & Inputs:\n" . json_encode($promptPayload, JSON_PRETTY_PRINT)]
                        ]
                    ]
                ],
                'generationConfig' => [
                    'responseMimeType' => 'application/json',
                    'temperature' => 0.2,
                ]
            ]);

            if ($response->successful()) {
                $body = $response->json();
                $text = $body['candidates'][0]['content']['parts'][0]['text'] ?? null;
                if ($text) {
                    $decoded = json_decode($text, true);
                    if ($decoded && !empty($decoded['sections'])) {
                        return $decoded;
                    }
                }
            }
        } catch (\Throwable $e) {
            Log::warning("Gemini generation failed, falling back to deterministic facts-grounded engine: " . $e->getMessage());
        }

        return $this->generateDeterministicWebsite($business, $researchData, $extractedDocs);
    }

    public function regenerateSection(array $section, string $directive, array $business): array
    {
        if (empty($this->apiKey)) {
            return $this->regenerateDeterministicSection($section, $directive, $business);
        }

        try {
            $systemPrompt = $this->getSectionRegeneratePrompt();
            $url = "https://generativelanguage.googleapis.com/v1beta/models/{$this->model}:generateContent?key={$this->apiKey}";
            $prompt = "Section to regenerate: " . json_encode($section) . "\nDirective: {$directive}\nBusiness: " . json_encode($business);

            $response = Http::timeout(20)->post($url, [
                'contents' => [
                    [
                        'parts' => [
                            ['text' => "{$systemPrompt}\n\nInput Context:\n{$prompt}"]
                        ]
                    ]
                ],
                'generationConfig' => [
                    'responseMimeType' => 'application/json',
                    'temperature' => 0.2,
                ]
            ]);

            if ($response->successful()) {
                $body = $response->json();
                $text = $body['candidates'][0]['content']['parts'][0]['text'] ?? null;
                if ($text) {
                    $decoded = json_decode($text, true);
                    if ($decoded && !empty($decoded['section_type'])) {
                        return $decoded;
                    }
                }
            }
        } catch (\Throwable $e) {
            Log::warning("Gemini section regeneration failed: " . $e->getMessage());
        }

        return $this->regenerateDeterministicSection($section, $directive, $business);
    }

    protected function buildPromptPayload(array $business, array $researchData, array $extractedDocs): array
    {
        return [
            'business' => [
                'name' => $business['name'] ?? '',
                'category' => $business['category'] ?? '',
                'city' => $business['city'] ?? '',
                'address' => $business['address'] ?? null,
                'phone' => $business['phone'] ?? null,
                'email' => $business['email'] ?? null,
                'description' => $business['description'] ?? '',
            ],
            'verified_facts' => $researchData['discoveredFacts'] ?? [],
            'extracted_document_entities' => array_map(fn($d) => $d['extracted_entities'] ?? [], $extractedDocs),
            'research_sources' => $researchData['sources'] ?? [],
        ];
    }

    public function generateDeterministicWebsite(array $business, array $researchData = [], array $extractedDocs = []): array
    {
        $name = $business['name'] ?? 'Local Business';
        $category = $business['category'] ?? 'Services';
        $city = $business['city'] ?? 'City';
        $address = $business['address'] ?? null;
        $phone = $business['phone'] ?? null;
        $email = $business['email'] ?? null;

        $items = [];
        foreach ($extractedDocs as $doc) {
            $entities = $doc['extracted_entities'] ?? [];
            if (!empty($entities['detected_prices'])) {
                foreach (array_slice($entities['detected_prices'], 0, 4) as $idx => $price) {
                    $items[] = [
                        'title' => "Signature Item " . ($idx + 1),
                        'description' => "Verified authentic offering from {$name}",
                        'price' => $price,
                    ];
                }
            }
        }

        if (empty($items)) {
            $items = [
                ['title' => "{$category} Consultation", 'description' => "Direct assistance tailored to client requirements.", 'price' => null],
                ['title' => "Standard Service", 'description' => "Reliable execution adhering to professional quality benchmarks.", 'price' => null],
            ];
        }

        return [
            'business' => [
                'name' => $name,
                'tagline' => "Authentic {$category} in {$city}",
                'category' => $category,
                'city' => $city,
                'address' => $address,
                'phone' => $phone,
                'email' => $email,
            ],
            'theme' => [
                'recommended_slug' => 'modern-business',
                'primary_color' => '#2563eb',
                'font_pair' => 'Inter',
            ],
            'navigation' => [
                ['label' => 'Home', 'anchor' => '#hero'],
                ['label' => 'About', 'anchor' => '#about'],
                ['label' => 'Offerings', 'anchor' => '#offerings'],
                ['label' => 'Contact', 'anchor' => '#contact'],
            ],
            'sections' => [
                [
                    'section_id' => 'hero-1',
                    'section_type' => 'hero',
                    'heading' => "Welcome to {$name}",
                    'subheading' => "Discover genuine {$category} rooted in the heart of {$city}.",
                    'content' => !empty($business['description']) ? $business['description'] : "Providing authentic {$category} solutions with verified high standards.",
                    'cta' => ['label' => 'Contact Us', 'url' => '#contact'],
                    'items' => [],
                    'media' => ['images' => ['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80']],
                    'design_config' => ['alignment' => 'left', 'variant' => 'default'],
                    'source_citations' => ['Owner Registration Submission'],
                ],
                [
                    'section_id' => 'about-1',
                    'section_type' => 'about',
                    'heading' => "About {$name}",
                    'subheading' => "Dedicated to serving our community in {$city}.",
                    'content' => !empty($business['description']) ? $business['description'] : "{$name} provides reliable {$category} services focused on transparency and factual excellence.",
                    'cta' => ['label' => 'Learn More', 'url' => '#offerings'],
                    'items' => [],
                    'media' => ['images' => ['https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80']],
                    'design_config' => ['alignment' => 'left', 'variant' => 'card'],
                    'source_citations' => ['Owner Registration Submission'],
                ],
                [
                    'section_id' => 'offerings-1',
                    'section_type' => 'services',
                    'heading' => 'Featured Offerings',
                    'subheading' => "Grounded in verified documentation and genuine client requests.",
                    'content' => 'Review our authentic offerings below.',
                    'cta' => ['label' => 'Book Inquiry', 'url' => '#contact'],
                    'items' => $items,
                    'media' => ['images' => []],
                    'design_config' => ['alignment' => 'center', 'variant' => 'default'],
                    'source_citations' => ['Uploaded Business Documents'],
                ],
                [
                    'section_id' => 'contact-1',
                    'section_type' => 'contact',
                    'heading' => 'Get in Touch',
                    'subheading' => 'We are here to answer your questions and take reservations.',
                    'content' => "Reach out directly to {$name}.",
                    'cta' => ['label' => 'Send Message', 'url' => '#'],
                    'items' => [
                        ['label' => 'Phone', 'value' => $phone ?? 'Available upon request'],
                        ['label' => 'Email', 'value' => $email ?? 'Available upon request'],
                        ['label' => 'Location', 'value' => $address ? "{$address}, {$city}" : $city],
                    ],
                    'media' => ['images' => []],
                    'design_config' => ['alignment' => 'left', 'variant' => 'card'],
                    'source_citations' => ['Owner Provided Registration'],
                ],
                [
                    'section_id' => 'footer-1',
                    'section_type' => 'footer',
                    'heading' => $name,
                    'subheading' => null,
                    'content' => "© " . date('Y') . " {$name}. All rights reserved. Powered by AI Builds My Website.",
                    'cta' => null,
                    'items' => [],
                    'media' => ['images' => []],
                    'design_config' => ['alignment' => 'center', 'variant' => 'default'],
                    'source_citations' => [],
                ],
            ],
            'seo' => [
                'title' => "{$name} - {$category} in {$city}",
                'description' => "Official verified website for {$name}, offering premier {$category} in {$city}.",
                'keywords' => array_values(array_filter([$name, $category, $city, 'official website'])),
            ],
            'unresolved_questions' => [],
        ];
    }

    public function regenerateDeterministicSection(array $section, string $directive, array $business): array
    {
        $updated = $section;
        $d = strtolower($directive);

        if (str_contains($d, 'professional')) {
            $updated['heading'] = "Distinguished " . ($section['heading'] ?? 'Services');
            $updated['content'] = "Committed to delivering peerless excellence with verified adherence to industry standards.";
        } elseif (str_contains($d, 'shorter')) {
            $updated['heading'] = $section['heading'] ?? 'Overview';
            $words = explode(' ', $section['content'] ?? '');
            $updated['content'] = implode(' ', array_slice($words, 0, 10)) . "...";
        } elseif (str_contains($d, 'seo')) {
            $city = $business['city'] ?? 'Local';
            $category = $business['category'] ?? 'Services';
            $updated['heading'] = ($section['heading'] ?? '') . " | Top {$category} in {$city}";
            $updated['content'] = ($section['content'] ?? '') . " Find the highest rated {$category} solutions right here in {$city}.";
        } else {
            $updated['content'] = ($section['content'] ?? '') . " (Refined for enhanced clarity and audience connection).";
        }

        return $updated;
    }

    protected function getFullWebsiteSystemPrompt(): string
    {
        return <<<'PROMPT'
You are an expert full-stack website designer and senior copywriter.
Your task is to generate complete, structured website content and navigation for a verified business based strictly on the provided evidence.

GOLDEN RULE:
NEVER INVENT BUSINESS FACTS.
If an address, phone number, operational hours, price, testimonial, award, or certification cannot be verified from the provided business details or documents, NEVER fabricate it. Leave it unmentioned, use honest descriptive copy, or flag it under unresolved_questions.

You MUST respond strictly with valid JSON conforming to this schema:
{
  "business": {
    "name": "string",
    "tagline": "string",
    "category": "string",
    "city": "string",
    "address": "string or null",
    "phone": "string or null",
    "email": "string or null"
  },
  "theme": {
    "recommended_slug": "modern-business | minimal-elegant | creative-professional",
    "primary_color": "hex",
    "font_pair": "string"
  },
  "navigation": [
    {"label": "string", "anchor": "string"}
  ],
  "sections": [
    {
      "section_id": "string",
      "section_type": "hero | about | services | products | features | gallery | pricing | testimonials | faq | contact | footer",
      "heading": "string",
      "subheading": "string",
      "content": "string",
      "cta": {"label": "string", "url": "string"},
      "items": [],
      "media": {"images": ["string"]},
      "design_config": {"alignment": "left|center", "variant": "default|card|accent"},
      "source_citations": ["string"]
    }
  ],
  "seo": {
    "title": "string",
    "description": "string",
    "keywords": ["string"]
  },
  "unresolved_questions": []
}
PROMPT;
    }

    protected function getSectionRegeneratePrompt(): string
    {
        return <<<'PROMPT'
You are a senior web copywriter.
Regenerate ONLY the requested single section of the website using the specific refinement directive (e.g., 'more professional', 'shorter', 'more engaging', 'improve SEO', 'simple language').

CRITICAL RULES:
1. Preserve all verified facts (phone numbers, addresses, real service names).
2. Do not hallucinate unverified claims.
3. Return strictly a JSON object representing the regenerated section conforming to:
{
  "section_id": "string",
  "section_type": "string",
  "heading": "string",
  "subheading": "string",
  "content": "string",
  "cta": {"label": "string", "url": "string"},
  "items": [],
  "media": {"images": ["string"]},
  "design_config": {},
  "source_citations": []
}
PROMPT;
    }
}

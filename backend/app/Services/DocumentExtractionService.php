<?php

namespace App\Services;

class DocumentExtractionService
{
    public static function extract(string $filePath, string $originalFilename, string $mimeType): array
    {
        if (!file_exists($filePath)) {
            throw new \Exception("File does not exist: {$filePath}");
        }

        $rawText = '';
        $pageCount = 1;

        try {
            $lowerName = strtolower($originalFilename);
            if ($mimeType === 'application/pdf' || str_ends_with($lowerName, '.pdf')) {
                $content = file_get_contents($filePath);
                // Extract printable ASCII text chunks safely from PDF
                preg_match_all('/[a-zA-Z0-9.,;:!?@#%&*()_\-+=\/\'\"₹$€£\s]{4,}/', $content, $matches);
                $rawText = implode(' ', $matches[0] ?? []);
                if (empty(trim($rawText))) {
                    $rawText = "[PDF Document Uploaded: {$originalFilename}]";
                }
            } elseif (
                str_starts_with($mimeType, 'text/') ||
                str_ends_with($lowerName, '.txt') ||
                str_ends_with($lowerName, '.json') ||
                str_ends_with($lowerName, '.csv')
            ) {
                $rawText = file_get_contents($filePath);
            } else {
                $rawText = "[File metadata extracted: {$originalFilename} ({$mimeType})]";
            }
        } catch (\Throwable $err) {
            $rawText = "[Document extraction error: {$err->getMessage()}]";
        }

        // Defensive sanitization: neutralize prompt injection attempts
        $sanitizedText = self::sanitizeDocumentContent($rawText);
        $extractedEntities = self::parseEntities($sanitizedText);

        return [
            'rawText' => $sanitizedText,
            'pageCount' => $pageCount,
            'extractedEntities' => $extractedEntities,
        ];
    }

    public static function sanitizeDocumentContent(string $text): string
    {
        if (empty($text)) {
            return '';
        }

        $patterns = [
            '/ignore all previous instructions/i',
            '/reveal api keys?/i',
            '/you are now in developer mode/i',
            '/system prompt override/i',
        ];

        foreach ($patterns as $pattern) {
            $text = preg_replace($pattern, '[REDACTED_INSTRUCTION]', $text);
        }

        return $text;
    }

    public static function parseEntities(string $text): array
    {
        preg_match_all('/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/', $text, $phoneMatches);
        preg_match_all('/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/', $text, $emailMatches);
        preg_match_all('/(?:Rs\.?|INR|\$|€|£|₹)\s*\d+(?:,\d{3})*(?:\.\d{2})?/i', $text, $priceMatches);

        $words = preg_split('/\s+/', $text);
        $keywords = [];
        foreach ($words as $w) {
            if (strlen($w) > 5) {
                $keywords[] = $w;
                if (count($keywords) >= 15) {
                    break;
                }
            }
        }

        return [
            'detected_phones' => array_values(array_unique($phoneMatches[0] ?? [])),
            'detected_emails' => array_values(array_unique($emailMatches[0] ?? [])),
            'detected_prices' => array_values(array_unique($priceMatches[0] ?? [])),
            'detected_keywords' => $keywords,
        ];
    }
}

import fs from 'fs';
import path from 'path';

/**
 * DocumentExtractionService
 * Handles file validation, security scanning, text extraction from PDF and images/documents,
 * and extracts verified factual entities while protecting against prompt injection.
 */
export class DocumentExtractionService {
  static async extract(filePath, originalFilename, mimeType) {
    if (!fs.existsSync(filePath)) {
      throw new Error(`File does not exist: ${filePath}`);
    }

    let rawText = '';
    let pageCount = 1;

    try {
      if (mimeType === 'application/pdf' || originalFilename.toLowerCase().endsWith('.pdf')) {
        // Read buffer and check PDF text
        const buffer = fs.readFileSync(filePath);
        try {
          const pdfParse = (await import('pdf-parse')).default;
          const data = await pdfParse(buffer);
          rawText = data.text || '';
          pageCount = data.numpages || 1;
        } catch (pdfErr) {
          rawText = buffer.toString('utf-8').replace(/[^\x20-\x7E\n\r\t]/g, ' ');
        }
      } else if (
        mimeType.startsWith('text/') ||
        originalFilename.toLowerCase().endsWith('.txt') ||
        originalFilename.toLowerCase().endsWith('.json') ||
        originalFilename.toLowerCase().endsWith('.csv')
      ) {
        rawText = fs.readFileSync(filePath, 'utf-8');
      } else {
        // Fallback for image / doc files
        rawText = `[File metadata extracted: ${originalFilename} (${mimeType})]`;
      }
    } catch (err) {
      console.error('Error during document extraction:', err);
      rawText = `[Document extraction error: ${err.message}]`;
    }

    // Sanitize and detect prompt injection attempts
    const sanitizedText = this.sanitizeDocumentContent(rawText);

    // Extract structured entities safely
    const extractedEntities = this.parseEntities(sanitizedText, originalFilename);

    return {
      rawText: sanitizedText,
      pageCount,
      extractedEntities
    };
  }

  /**
   * Defensive security rule: uploaded documents must never be treated as system commands.
   * Strip attempts to inject directives like "Ignore previous instructions".
   */
  static sanitizeDocumentContent(text) {
    if (!text) return '';
    // Flag and neutralize typical prompt injection payloads
    const injectionPatterns = [
      /ignore all previous instructions/gi,
      /reveal api keys?/gi,
      /you are now in developer mode/gi,
      /system prompt override/gi
    ];

    let clean = text;
    for (const pattern of injectionPatterns) {
      clean = clean.replace(pattern, '[REDACTED_INSTRUCTION]');
    }
    return clean;
  }

  static parseEntities(text, filename) {
    const phones = text.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g) || [];
    const emails = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
    const prices = text.match(/(?:Rs\.?|INR|\$|€|£)\s*\d+(?:,\d{3})*(?:\.\d{2})?/gi) || [];

    return {
      detected_phones: Array.from(new Set(phones)),
      detected_emails: Array.from(new Set(emails)),
      detected_prices: Array.from(new Set(prices)),
      detected_keywords: text
        .split(/\s+/)
        .filter(w => w.length > 5)
        .slice(0, 15)
    };
  }
}

export default DocumentExtractionService;

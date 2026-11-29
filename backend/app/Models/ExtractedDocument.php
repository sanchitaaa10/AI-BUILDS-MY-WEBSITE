<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ExtractedDocument extends Model
{
    use HasFactory;

    protected $fillable = [
        'uploaded_document_id',
        'business_id',
        'raw_text',
        'extracted_entities',
        'page_count',
    ];

    protected $casts = [
        'extracted_entities' => 'array',
        'page_count' => 'integer',
    ];

    public function uploadedDocument()
    {
        return $this->belongsTo(UploadedDocument::class);
    }

    public function business()
    {
        return $this->belongsTo(Business::class);
    }
}

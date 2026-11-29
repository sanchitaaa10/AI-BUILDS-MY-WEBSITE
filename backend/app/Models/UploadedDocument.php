<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UploadedDocument extends Model
{
    use HasFactory;

    protected $fillable = [
        'business_id',
        'original_filename',
        'stored_path',
        'mime_type',
        'file_size',
        'document_type',
        'extraction_status',
        'error_message',
    ];

    public function business()
    {
        return $this->belongsTo(Business::class);
    }

    public function extractedDocument()
    {
        return $this->hasOne(ExtractedDocument::class);
    }
}

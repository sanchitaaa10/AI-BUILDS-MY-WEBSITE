<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ResearchSource extends Model
{
    use HasFactory;

    protected $fillable = [
        'business_id',
        'source_url',
        'source_type',
        'title',
        'retrieved_content',
        'verification_status',
        'retrieved_at',
    ];

    protected $casts = [
        'retrieved_at' => 'datetime',
    ];

    public function business()
    {
        return $this->belongsTo(Business::class);
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Business extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'name',
        'category',
        'city',
        'address',
        'description',
        'phone',
        'email',
        'website_url',
        'google_business_url',
        'status',
        'opening_hours',
    ];

    protected $casts = [
        'opening_hours' => 'array',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function socialLinks()
    {
        return $this->hasMany(BusinessSocialLink::class);
    }

    public function uploadedDocuments()
    {
        return $this->hasMany(UploadedDocument::class);
    }

    public function extractedDocuments()
    {
        return $this->hasMany(ExtractedDocument::class);
    }

    public function researchSources()
    {
        return $this->hasMany(ResearchSource::class);
    }

    public function facts()
    {
        return $this->hasMany(BusinessFact::class);
    }

    public function conflicts()
    {
        return $this->hasMany(FactConflict::class);
    }

    public function clarificationQuestions()
    {
        return $this->hasMany(ClarificationQuestion::class);
    }

    public function websites()
    {
        return $this->hasMany(Website::class);
    }
}

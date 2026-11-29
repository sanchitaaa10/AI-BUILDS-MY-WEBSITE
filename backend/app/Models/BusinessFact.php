<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BusinessFact extends Model
{
    use HasFactory;

    protected $fillable = [
        'business_id',
        'fact_key',
        'fact_value',
        'confidence_level',
        'source_id',
        'is_confirmed_by_owner',
    ];

    protected $casts = [
        'is_confirmed_by_owner' => 'boolean',
    ];

    public function business()
    {
        return $this->belongsTo(Business::class);
    }

    public function source()
    {
        return $this->belongsTo(ResearchSource::class, 'source_id');
    }
}

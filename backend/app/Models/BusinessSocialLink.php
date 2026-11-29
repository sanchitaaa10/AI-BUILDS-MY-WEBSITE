<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BusinessSocialLink extends Model
{
    use HasFactory;

    protected $fillable = [
        'business_id',
        'platform',
        'url',
        'is_accessible',
    ];

    protected $casts = [
        'is_accessible' => 'boolean',
    ];

    public function business()
    {
        return $this->belongsTo(Business::class);
    }
}

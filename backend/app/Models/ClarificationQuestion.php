<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ClarificationQuestion extends Model
{
    use HasFactory;

    protected $fillable = [
        'business_id',
        'category',
        'question',
        'options',
        'owner_answer',
        'is_answered',
    ];

    protected $casts = [
        'options' => 'array',
        'is_answered' => 'boolean',
    ];

    public function business()
    {
        return $this->belongsTo(Business::class);
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AiGenerationLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'business_id',
        'website_id',
        'prompt_type',
        'prompt_sent',
        'response_received',
        'status',
        'error_message',
        'tokens_used',
    ];

    public function business()
    {
        return $this->belongsTo(Business::class);
    }

    public function website()
    {
        return $this->belongsTo(Website::class);
    }
}

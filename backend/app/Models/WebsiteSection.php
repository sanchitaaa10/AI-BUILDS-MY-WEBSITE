<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WebsiteSection extends Model
{
    use HasFactory;

    protected $fillable = [
        'website_id',
        'section_id',
        'section_type',
        'heading',
        'subheading',
        'content',
        'cta',
        'media',
        'items',
        'design_config',
        'source_citations',
        'order_index',
        'is_visible',
    ];

    protected $casts = [
        'cta' => 'array',
        'media' => 'array',
        'items' => 'array',
        'design_config' => 'array',
        'source_citations' => 'array',
        'is_visible' => 'boolean',
        'order_index' => 'integer',
    ];

    public function website()
    {
        return $this->belongsTo(Website::class);
    }
}

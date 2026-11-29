<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WebsiteTheme extends Model
{
    use HasFactory;

    protected $fillable = [
        'slug',
        'name',
        'description',
        'color_palette',
        'typography',
    ];

    protected $casts = [
        'color_palette' => 'array',
        'typography' => 'array',
    ];
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Website extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'business_id',
        'user_id',
        'theme_slug',
        'title',
        'slug',
        'status',
        'navigation',
        'seo_metadata',
        'published_at',
    ];

    protected $casts = [
        'navigation' => 'array',
        'seo_metadata' => 'array',
        'published_at' => 'datetime',
    ];

    public function business()
    {
        return $this->belongsTo(Business::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function sections()
    {
        return $this->hasMany(WebsiteSection::class)->orderBy('order_index');
    }

    public function versions()
    {
        return $this->hasMany(WebsiteVersion::class)->orderByDesc('version_number');
    }

    public function publishingLogs()
    {
        return $this->hasMany(PublishingLog::class);
    }
}

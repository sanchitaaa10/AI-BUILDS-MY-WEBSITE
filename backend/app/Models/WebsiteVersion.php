<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WebsiteVersion extends Model
{
    use HasFactory;

    protected $fillable = [
        'website_id',
        'version_number',
        'change_summary',
        'snapshot_data',
        'created_by',
    ];

    protected $casts = [
        'snapshot_data' => 'array',
        'version_number' => 'integer',
    ];

    public function website()
    {
        return $this->belongsTo(Website::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}

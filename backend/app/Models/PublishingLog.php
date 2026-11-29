<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PublishingLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'website_id',
        'action',
        'public_url',
        'performed_by',
    ];

    public function website()
    {
        return $this->belongsTo(Website::class);
    }

    public function performer()
    {
        return $this->belongsTo(User::class, 'performed_by');
    }
}

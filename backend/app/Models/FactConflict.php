<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FactConflict extends Model
{
    use HasFactory;

    protected $fillable = [
        'business_id',
        'field_name',
        'value_a',
        'source_a_description',
        'value_b',
        'source_b_description',
        'resolution_status',
        'resolved_value',
    ];

    public function business()
    {
        return $this->belongsTo(Business::class);
    }
}

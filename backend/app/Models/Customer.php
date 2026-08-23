<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Customer extends Model
{
    protected $table = 'customer';
    protected $fillable = [
        'customer_name',
        'service_required',
        'arrival_time',
        'original_priority',
        'status',
    ];
    protected $casts = [
        'arrival_time' => 'datetime',
    ];

}

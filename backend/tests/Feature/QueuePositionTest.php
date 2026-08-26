<?php

use App\Models\Customer;
use Carbon\Carbon;

test('emergency customers come before priority customers', function () {
    $priority = Customer::create([
        'customer_name' => 'Priority Customer',
        'service_required' => 'Service A',
        'arrival_time' => Carbon::now()->subMinutes(30),
        'original_priority' => 'Priority',
        'status' => 'Waiting',
    ]);

    $emergency = Customer::create([
        'customer_name' => 'Emergency Customer',
        'service_required' => 'Service B',
        'arrival_time' => Carbon::now()->subMinutes(20),
        'original_priority' => 'Emergency',
        'status' => 'Waiting',
    ]);

    $response = $this->getJson('/api/customers');

    $response->assertOk();
    $customers = collect($response->json('data'));

    $emergencyData = $customers->firstWhere('id', $emergency->id);
    $priorityData = $customers->firstWhere('id', $priority->id);

    expect($emergencyData['position'])->toBe(1)
        ->and($priorityData['position'])->toBe(2);
});

test('priority customers come before normal customers', function () {
    $normal = Customer::create([
        'customer_name' => 'Normal Customer',
        'service_required' => 'Service A',
        'arrival_time' => Carbon::now()->subMinutes(40),
        'original_priority' => 'Normal',
        'status' => 'Waiting',
    ]);

    $priority = Customer::create([
        'customer_name' => 'Priority Customer',
        'service_required' => 'Service B',
        'arrival_time' => Carbon::now()->subMinutes(20),
        'original_priority' => 'Priority',
        'status' => 'Waiting',
    ]);

    $response = $this->getJson('/api/customers');

    $response->assertOk();
    $customers = collect($response->json('data'));

    $priorityData = $customers->firstWhere('id', $priority->id);
    $normalData = $customers->firstWhere('id', $normal->id);

    expect($priorityData['position'])->toBe(1)
        ->and($normalData['position'])->toBe(2);
});

<?php

use App\Models\Customer;
use Carbon\Carbon;

test('first customer can be served successfully', function () {
    $customer = Customer::create([
        'customer_name' => 'First Customer',
        'service_required' => 'Consultation',
        'arrival_time' => Carbon::now()->subMinutes(10),
        'original_priority' => 'Normal',
        'status' => 'Waiting',
    ]);

    $response = $this->patchJson("/api/customers/{$customer->id}/status", [
        'status' => 'Being Served'
    ]);

    $response->assertOk();
    $response->assertJson([
        'message' => 'Customer status updated successfully',
    ]);

    $customer->refresh();
    expect($customer->status)->toBe('Being Served');
});

test('cannot serve second customer while first is being served', function () {
    $firstCustomer = Customer::create([
        'customer_name' => 'First Customer',
        'service_required' => 'Consultation',
        'arrival_time' => Carbon::now()->subMinutes(20),
        'original_priority' => 'Normal',
        'status' => 'Waiting',
    ]);

    $secondCustomer = Customer::create([
        'customer_name' => 'Second Customer',
        'service_required' => 'Checkup',
        'arrival_time' => Carbon::now()->subMinutes(10),
        'original_priority' => 'Normal',
        'status' => 'Waiting',
    ]);

    $this->patchJson("/api/customers/{$firstCustomer->id}/status", [
        'status' => 'Being Served'
    ]);

    $response = $this->patchJson("/api/customers/{$secondCustomer->id}/status", [
        'status' => 'Being Served'
    ]);

    $response->assertStatus(422);
    $response->assertJson([
        'message' => 'Another customer is already being served. Please complete or return them to queue first.',
    ]);

    $secondCustomer->refresh();
    expect($secondCustomer->status)->toBe('Waiting');
});

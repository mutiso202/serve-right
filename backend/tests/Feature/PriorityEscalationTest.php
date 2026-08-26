<?php

use App\Models\Customer;
use Carbon\Carbon;

test('normal customer waiting 90 minutes escalates to emergency', function () {
    $customer = Customer::create([
        'customer_name' => 'Jane Smith',
        'service_required' => 'Checkup',
        'arrival_time' => Carbon::now()->subMinutes(90),
        'original_priority' => 'Normal',
        'status' => 'Waiting',
    ]);

    $response = $this->getJson('/api/customers');

    $response->assertOk();
    $customerData = collect($response->json('data'))->firstWhere('id', $customer->id);

    expect($customerData['original_priority'])->toBe('Normal')
        ->and($customerData['effective_priority'])->toBe('Emergency');
});

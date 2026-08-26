<?php

namespace Database\Seeders;

use App\Models\Customer;
use Illuminate\Database\Seeder;

class PresentationSeeder extends Seeder
{
    public function run(): void
    {
        // Clear existing customers
        Customer::truncate();

        // Create customers with RECENT arrival times

        // Customer 1: Arrived 90 minutes ago (will escalate to Emergency)
        Customer::create([
            'customer_name' => 'Peter Johnson',
            'service_required' => 'Consultation',
            'arrival_time' => now()->subMinutes(90),
            'original_priority' => 'Normal',
            'status' => 'Waiting',
        ]);

        // Customer 2: Arrived 15 minutes ago (Emergency)
        Customer::create([
            'customer_name' => 'Mary Smith',
            'service_required' => 'Emergency Care',
            'arrival_time' => now()->subMinutes(15),
            'original_priority' => 'Emergency',
            'status' => 'Waiting',
        ]);

        // Customer 3: Arrived 20 minutes ago (Emergency)
        Customer::create([
            'customer_name' => 'John Doe',
            'service_required' => 'Check-up',
            'arrival_time' => now()->subMinutes(20),
            'original_priority' => 'Emergency',
            'status' => 'Waiting',
        ]);

        // Customer 4: Arrived 50 minutes ago (Priority, will escalate soon)
        Customer::create([
            'customer_name' => 'Susan Williams',
            'service_required' => 'Follow-up',
            'arrival_time' => now()->subMinutes(50),
            'original_priority' => 'Priority',
            'status' => 'Waiting',
        ]);

        // Customer 5: Arrived 30 minutes ago (Normal)
        Customer::create([
            'customer_name' => 'Daniel Brown',
            'service_required' => 'Routine',
            'arrival_time' => now()->subMinutes(30),
            'original_priority' => 'Normal',
            'status' => 'Waiting',
        ]);

        // Customer being served: Arrived 45 minutes ago
        Customer::create([
            'customer_name' => 'Alice Green',
            'service_required' => 'Treatment',
            'arrival_time' => now()->subMinutes(45),
            'original_priority' => 'Priority',
            'status' => 'Being Served',
        ]);

        // Add a completed customer for demo
        Customer::create([
            'customer_name' => 'Robert White',
            'service_required' => 'Check-up',
            'arrival_time' => now()->subHours(2),
            'original_priority' => 'Normal',
            'status' => 'Completed',
        ]);

        $this->command->info('Presentation data seeded successfully!');
    }
}

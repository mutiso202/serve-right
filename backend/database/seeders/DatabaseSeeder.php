<?php

namespace Database\Seeders;

use App\Models\Customer;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Clear existing customers
        Customer::truncate();

        // Assessment scenario: customers waiting at 11:15 AM on 2026-08-19
        Customer::create([
            'customer_name' => 'Peter',
            'service_required' => 'Consultation',
            'arrival_time' => '2026-08-19 09:45:00',
            'original_priority' => 'Normal',
            'status' => 'Waiting',
        ]);

        Customer::create([
            'customer_name' => 'Mary',
            'service_required' => 'Emergency Care',
            'arrival_time' => '2026-08-19 11:01:00',
            'original_priority' => 'Emergency',
            'status' => 'Waiting',
        ]);

        Customer::create([
            'customer_name' => 'John',
            'service_required' => 'Check-up',
            'arrival_time' => '2026-08-19 11:04:00',
            'original_priority' => 'Emergency',
            'status' => 'Waiting',
        ]);

        Customer::create([
            'customer_name' => 'Susan',
            'service_required' => 'Follow-up',
            'arrival_time' => '2026-08-19 10:25:00',
            'original_priority' => 'Priority',
            'status' => 'Waiting',
        ]);

        Customer::create([
            'customer_name' => 'Daniel',
            'service_required' => 'Routine',
            'arrival_time' => '2026-08-19 10:50:00',
            'original_priority' => 'Normal',
            'status' => 'Waiting',
        ]);

        // Additional customer being served
        Customer::create([
            'customer_name' => 'Alice Brown',
            'service_required' => 'Treatment',
            'arrival_time' => '2026-08-19 10:00:00',
            'original_priority' => 'Priority',
            'status' => 'Being Served',
        ]);

        $this->command->info('Assessment scenario seeded successfully!');
    }
}

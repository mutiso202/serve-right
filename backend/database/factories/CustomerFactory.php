<?php

namespace Database\Factories;

use App\Models\Customer;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Customer>
 */
class CustomerFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'customer_name' => fake()->name(),
            'service_required' => fake()->randomElement([
                'Consultation',
                'Check-up',
                'Treatment',
                'Emergency Care',
                'Follow-up',
                'Routine',
            ]),
            'arrival_time' => fake()->dateTimeBetween('-2 hours', 'now'),
            'original_priority' => fake()->randomElement(['Normal', 'Priority', 'Emergency']),
            'status' => 'Waiting',
        ];
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use Illuminate\Http\Request;
use Carbon\Carbon;

class CustomerController extends Controller
{
    /**
     * Display a listing of customers with queue calculation.
     *
     * Assessment Rules:
     * - Calculate effective priority based on waiting time
     * - Sort by: effective priority (desc), arrival time (asc), id (asc)
     * - Only Waiting customers get positions
     */
    public function index(Request $request)
    {
        // Get current time (or from query param for testing - Rule 7)
        $currentTime = $request->query('current_time')
            ? Carbon::parse($request->query('current_time'))
            : Carbon::now();

        // Get all customers
        $customers = Customer::all()->map(function ($customer) use ($currentTime) {
            // Calculate waiting minutes
            $waitingMinutes = $this->calculateWaitingMinutes($customer->arrival_time, $currentTime);

            // Calculate effective priority
            $effectivePriority = $this->calculateEffectivePriority(
                $customer->original_priority,
                $waitingMinutes
            );

            // Format waiting time for display
            $waitingTime = $this->formatWaitingTime($waitingMinutes);

            return [
                'id' => $customer->id,
                'customer_name' => $customer->customer_name,
                'service_required' => $customer->service_required,
                'arrival_time' => $customer->arrival_time->toIso8601String(),
                'original_priority' => $customer->original_priority,
                'effective_priority' => $effectivePriority,
                'status' => $customer->status,
                'waiting_minutes' => $waitingMinutes,
                'waiting_time' => $waitingTime,
                'position' => null, // Will be set for Waiting customers
                'created_at' => $customer->created_at,
                'updated_at' => $customer->updated_at,
            ];
        });

        // Calculate queue positions for Waiting customers
        $customersWithPositions = $this->calculateQueuePositions($customers);

        return response()->json([
            'data' => $customersWithPositions,
            'current_time' => $currentTime->toIso8601String(),
        ]);
    }

    /**
     * Store a newly created customer.
     */
    public function store(Request $request)
    {
        // Validate incoming data
        $validated = $request->validate([
            'customer_name' => 'required|string|min:2|max:255',
            'service_required' => 'required|string|max:255',
            'arrival_time' => 'required|date',
            'original_priority' => 'required|in:Normal,Priority,Emergency',
        ]);

        // Create customer (status defaults to Waiting)
        $customer = Customer::create([
            'customer_name' => $validated['customer_name'],
            'service_required' => $validated['service_required'],
            'arrival_time' => $validated['arrival_time'],
            'original_priority' => $validated['original_priority'],
            'status' => 'Waiting',
        ]);

        return response()->json([
            'message' => 'Customer added to queue successfully',
            'data' => $customer,
        ], 201);
    }

    /**
     * Update customer status.
     *
     * Assessment Rule 5: Valid status transitions
     * Assessment Rule 6: Only one customer can be "Being Served"
     */
    public function updateStatus(Request $request, $id)
    {
        $customer = Customer::findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|in:Waiting,Being Served,Completed,Cancelled',
        ]);

        $newStatus = $validated['status'];
        $currentStatus = $customer->status;

        // Rule 5: Validate status transitions
        $validTransitions = [
            'Waiting' => ['Being Served', 'Cancelled'],
            'Being Served' => ['Completed', 'Waiting'],
            'Completed' => [],
            'Cancelled' => [],
        ];

        if (!in_array($newStatus, $validTransitions[$currentStatus])) {
            return response()->json([
                'message' => "Invalid status transition from {$currentStatus} to {$newStatus}",
                'valid_transitions' => $validTransitions[$currentStatus],
            ], 422);
        }

        // Rule 6: One customer being served at a time
        if ($newStatus === 'Being Served') {
            $beingServedCount = Customer::where('status', 'Being Served')
                ->where('id', '!=', $id)
                ->count();

            if ($beingServedCount > 0) {
                return response()->json([
                    'message' => 'Another customer is already being served. Please complete or return them to queue first.',
                ], 422);
            }
        }

        // Update status
        $customer->status = $newStatus;
        $customer->save();

        return response()->json([
            'message' => 'Customer status updated successfully',
            'data' => $customer,
        ]);
    }

    /**
     * Calculate waiting time in minutes.
     * Assessment Rule 4: Waiting time measurement
     */
    private function calculateWaitingMinutes($arrivalTime, $currentTime)
    {
        $arrival = Carbon::parse($arrivalTime);
        $diffMinutes = $arrival->diffInMinutes($currentTime, false);

        return max(0, $diffMinutes); // Never negative
    }

    /**
     * Format waiting time for display.
     */
    private function formatWaitingTime($minutes)
    {
        if ($minutes < 60) {
            return "{$minutes} min";
        }

        $hours = floor($minutes / 60);
        $mins = $minutes % 60;

        return $mins > 0 ? "{$hours} hr {$mins} min" : "{$hours} hr";
    }

    /**
     * Calculate effective priority based on waiting time.
     * Assessment Rule 3: Waiting-time escalation
     */
    private function calculateEffectivePriority($originalPriority, $waitingMinutes)
    {
        if ($originalPriority === 'Emergency') {
            return 'Emergency';
        }

        if ($originalPriority === 'Priority') {
            return $waitingMinutes >= 45 ? 'Emergency' : 'Priority';
        }

        if ($originalPriority === 'Normal') {
            if ($waitingMinutes >= 90) return 'Emergency';
            if ($waitingMinutes >= 60) return 'Priority';
            return 'Normal';
        }

        return $originalPriority;
    }

    /**
     * Calculate queue positions.
     * Assessment Rule 1 & 2: Ordering and tie-breaks
     */
    private function calculateQueuePositions($customers)
    {
        // Separate waiting and non-waiting customers
        $waiting = $customers->filter(fn($c) => $c['status'] === 'Waiting')->values();
        $nonWaiting = $customers->filter(fn($c) => $c['status'] !== 'Waiting')->values();

        // Sort waiting customers by priority rules
        $sorted = $waiting->sortBy([
            // Primary: Effective priority (Emergency=3, Priority=2, Normal=1) - descending
            fn($a, $b) => $this->priorityValue($b['effective_priority']) <=> $this->priorityValue($a['effective_priority']),
            // Secondary: Arrival time - ascending (earlier first)
            fn($a, $b) => Carbon::parse($a['arrival_time'])->timestamp <=> Carbon::parse($b['arrival_time'])->timestamp,
            // Tertiary: ID - ascending (created first)
            fn($a, $b) => $a['id'] <=> $b['id'],
        ])->values();

        // Assign positions to waiting customers
        $withPositions = $sorted->map(function ($customer, $index) {
            $customer['position'] = $index + 1;
            return $customer;
        });

        // Merge back with non-waiting customers
        return $withPositions->concat($nonWaiting)->values();
    }

    /**
     * Convert priority to numeric value for sorting.
     */
    private function priorityValue($priority)
    {
        return match($priority) {
            'Emergency' => 3,
            'Priority' => 2,
            'Normal' => 1,
            default => 0,
        };
    }
}

# ServeRight - Queue Management System

A queue management system that automatically prioritizes customers based on waiting time escalation and original priority. Built for     
receptionists to efficiently manage service queues with fair, rule-based ordering.

**Tech Stack:** Laravel 11 (Backend), React 18 (Frontend), MySQL 8.0    
**Frontend Choice:** React was chosen for its component-based architecture and strong ecosystem. 
**Requirements:** PHP 8.2+, Composer, Node.js 18+, npm, MySQL 8.0+

## How It Works

The system determines who to serve next using:
1. **Effective Priority** - Normal customers escalate to Priority at 60 minutes, Emergency at 90 minutes
2. **Arrival Time** - Earlier arrivals served first within same priority
3. **Record ID** - Tie-breaker if arrival times are identical

**Example:** Peter (Normal, 95 min wait) serves before Mary (Emergency, 10 min wait) because his waiting time escalated him to Emergency and he     
arrived earlier.

## Installation

```bash                                                                                                                                             
  # Clone and setup backend                                                                                                                           
  git clone https://github.com/mutiso202/serve-right                                                                                                  
  cd ServeRight                                                                                                                                       
  composer install                                                                                                                                    
  cp .env.example .env                                                                                                                                
                                                                                                                                                      
  # Configure database in .env                                                                                                                        
  DB_DATABASE=serveright                                                                                                                              
  DB_USERNAME=root                                                                                                                                    
  DB_PASSWORD=your_password                                                                                                                           
                                                                                                                                                      
  # Initialize database                                                                                                                               
  php artisan key:generate                                                                                                                            
  mysql -u root -p -e "CREATE DATABASE serveright;"                                                                                                   
  php artisan migrate --seed                                                                                                                          
  php artisan serve  # http://127.0.0.1:8000                                                                                                          
                                                                                                                                                      
  # Setup frontend (new terminal)                                                                                                                     
  cd frontend                                                                                                                                         
  npm install                                                                                                                                         
  npm start  # http://localhost:3000
  ```

## Usage
Access the application at http://localhost:3000

**Dashboard Features**
- View key metrics (Total Customers, In Queue)
- See next customer to serve with one-click action
- Quick "Serve Next" or "Complete" buttons
- View top 5 customers in waiting queue

**Managing the Queue**
1. **Add Customer:** Click the floating + button (bottom right)
  - Enter name, service, priority (defaults to Normal)
  - Arrival time defaults to now
2. **Serve Customer:** Click "Serve Next" on dashboard or "Serve" button in queue
3. **Complete Service:** Click "Complete" button when done
4. **Search:** Use search bar to filter by customer name or service
5. **View All:** Click "See all customers" from dashboard to access full queue

**Status Actions**
- **Waiting:** Can Serve or Cancel
- **Being Served:** Can Complete or Return to Queue
- **Completed/Cancelled:** No actions available

## Design Approach & Thought Process

**Problem Analysis**
Analyzed real healthcare queues: purely time-based systems ignore emergencies, purely priority-based systems ignore fairness. Solution: dynamic     
priority escalation rules that balance both.
- **Key Constraint:** Single receptionist serving one customer at a time

**User-Centered Design**
User Stories:
- Add customers quickly (most frequent action)
- See who's next without calculation
- Update status through service workflow
- Identify escalations at a glance

UI Strategy:
- Dashboard: Quick actions, key metrics, next customer prominent
- Queue View: Complete list, search, all statuses
- Add Modal: Fast entry, smart defaults (arrival=now, priority=Normal)

**Technical Architecture**
- Repository Pattern (Frontend): Separates API calls from components. Components call CustomerRepository.updateStatus(), not direct fetch
- Service Layer (Backend): Queue logic centralized in utilities (calculateQueuePositions), not scattered across controllers.
- Hybrid Calculation: Server - Enriches data (waiting time, effective priority), Client calculates positions for responsive UI updates

**Data Validation Strategy**
- **Frontend:** Immediate feedback: Arrival time cannot be future (max 24 hours past), name has min 2 chars, services has dropdown to prevent typos
- **Backend:** Data integrity, Checks one-customer-being-served rule, Enforces valid status transitions

**Edge Cases Proactively Addressed**

**What if receptionist accidentally tries to serve two customers simultaneously?**                                                                  
→ Backend validates rule before each update. Returns 422 error if customer already being served.

**What if invalid status transition attempted (e.g., Waiting directly to Completed)?**
→ Backend enforces valid workflow: Waiting → Being Served → Completed/Cancelled. Invalid transitions rejected with 422 error.

**What if a customer from yesterday is still showing as "Waiting"?**
→ Display handles large values ("166 hr"). 24-hour limit prevents adding stale customers (same-day queue focus).

**What if same customer name added twice?**                                                                                                         
→ System allows duplicate names (realistic - two "John Smith"). Each customer tracked by unique ID, not name.

**What if arrival time is in future or far past?**                                                                                                                         
→ Frontend validates arrival time must be within last 24 hours. Backend validates date format and rejects invalid timestamps.

**Progressive Enhancement Approach**

Built in phases to validate core logic early:

1. **Phase 1:** Core queue calculation (priority escalation, ordering)
2. **Phase 2:** View queue UI with real data
3. **Phase 3:** Add/update customer functionality
4. **Phase 4:** Dashboard with quick actions
5. **Phase 5:** Polish (search, validation, error handling)

## Additional Business Rules (besides the 7 Core Assessment Rules)

- Arrival time constraints (not future, max 24h past)
- Customer name validation (min 2 chars, trimmed)
- Service catalog (dropdown, not free text)

## Testing

**Automated Tests (5 tests)**

Implemented comprehensive Pest tests covering core business rules:

1. **Priority Escalation** - Verifies Normal customers escalate to Emergency after 90 minutes
2. **One-Customer-Being-Served** - Validates only one customer can be served at a time (Rule 6)
3. **Queue Ordering** - Tests Emergency > Priority > Normal ordering (Rule 1)
4. **Status Transitions** - Ensures valid status workflow (Waiting → Being Served → Completed)
5. **Arrival Time Tie-Breaking** - Confirms earlier arrivals served first within same priority (Rule 2)

**Run tests:**
  ```bash                                                                                                                                             
  cd backend                                                                                                                                          
  php artisan test 
  ```                                                                                                                                   
                                                                                                                                                      
Manual Testing                                                                                                                                      
Tested all status transitions, exact escalation thresholds (60 min, 90 min), one-customer-being-served enforcement, and UI states (empty queue,     
search, filters).                                                                                                                                   
                                                                                                                                                      
Test Data                                                                                                                                           
- Default seeder includes customers with various waiting times for priority escalation testing                                                      
- PresentationSeeder provides recent data (15-90 min ago) for clean demos

## Assumptions & Limitations

**Assumptions:**
- Single receptionist (no multi-user conflicts)
- Same-day queue (24-hour window)
- Accurate system clock

**Known Issues:**
- Long waits display as "6925 min" not "4 days 19 hr"
- Run `php artisan db:seed --class=PresentationSeeder` to seed fresh data for presentations

## Production Improvements

**Scalability Bottlenecks:**
1. No pagination (fetches all customers)
2. Missing indexes (status, arrival_time)
3. No caching (recalculates every request)
4. Sorting in app layer (should use database ORDER BY)

## Mobile Development Experience

Experienced mobile developer with Flutter. Have successfully built and deployed production applications to both Google Play Store and Apple App     
Store (e.g. Road Rims - available on Play Store).

**Skills:**
- Flutter framework for cross-platform development (iOS and Android)
- RESTful API integration and data persistence
- Play store deployment and release management
- Mobile-specific patterns (offline-first, push notifications, biometric auth)

**Approach to Mobile Queue System:**                                                                                                                
Would build a Flutter mobile app consuming this Laravel REST API. Architecture would include:
- Offline-first with local SQLite for poor connectivity scenarios
- Push notifications via Firebase for real-time queue updates
- Biometric authentication for staff access
- Responsive layouts for tablets 
- Background sync to handle network interruptions gracefully

## AI Assistant Usage 
I implemented the core business logic (queue calculations, priority escalation rules) based on the assessment requirements. 
Claude used for: Code review and improvement suggestions, Debugging during development
All code is fully understood and can be explained or modified on request.
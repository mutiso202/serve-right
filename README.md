# ServeRight - Queue Management System

A modern, real-time queue management system designed for medical facilities to efficiently manage customer waiting queues with intelligent     
priority escalation.

## Project Overview

ServeRight is a full-stack web application that helps receptionists manage customer queues efficiently. The system automatically calculates    
queue positions based on priority levels and waiting times, with intelligent escalation rules to ensure customers aren't waiting too long.


## Key Features

Queue Management
- Dynamic Queue Positioning - Automatic calculation based on effective priority and arrival time
- Priority Escalation - Smart escalation system:
    - Normal → Priority (after 60 minutes)
    - Normal/Priority → Emergency (after 90 minutes)
- Real-time Updates - Instant queue recalculation on status changes
- One-Customer-Being-Served Rule - Business logic ensures only one customer is served at a time

User Interface
- Dashboard View - Overview with key metrics and quick actions
- Queue View - Comprehensive queue management with search
- Quick Actions - One-click "Serve Next Customer" functionality
- Responsive Design - Works on desktop and mobile devices

Technical Highlights
- Repository Pattern - Clean separation of concerns in frontend architecture
- RESTful API - Well-structured Laravel backend
- Modern UI/UX - Built with TailwindCSS and Headless UI
- Type-Safe Forms - Client-side validation with real-time feedback

## Technologies Used

Frontend
- React 18 - Modern UI library
- TailwindCSS - Utility-first CSS framework
- Headless UI - Unstyled, accessible UI components
- Heroicons - Beautiful hand-crafted SVG icons

Backend
- Laravel 11 - PHP web application framework
- MySQL 8.0 - Relational database
- RESTful API - JSON-based API architecture

Architecture Patterns
- Repository Pattern - Data access abstraction
- Service Layer - Business logic separation
- Component-Based UI - Reusable React components

## Prerequisites

Before you begin, ensure you have the following installed:

- PHP 8.2 or higher
- Composer (PHP dependency manager)
- Node.js 18.x or higher
- npm (comes with Node.js)
- MySQL 8.0 or higher

## Installation

1. Clone the Repository

  ```bash                                                                                                                                        
  git clone https://github.com/yourusername/ServeRight.git                                                                                       
  cd ServeRight                                                                                                                                  
                                                                                                                                                 
  2. Backend Setup (Laravel)                                                                                                                     
                                                                                                                                                 
  Install PHP Dependencies                                                                                                                       
  composer install                                                                                                                               
                                                                                                                                                 
  Configure Environment                                                                                                                          
  # Create environment file                                                                                                                      
  cp .env.example .env                                                                                                                           
                                                                                                                                                 
  # Generate application key                                                                                                                     
  php artisan key:generate                                                                                                                       
                                                                                                                                                 
  Database Configuration                                                                                                                         
                                                                                                                                                 
  Edit .env and configure your database:                                                                                                         
                                                                                                                                                 
  DB_CONNECTION=mysql                                                                                                                            
  DB_HOST=127.0.0.1                                                                                                                              
  DB_PORT=3306                                                                                                                                   
  DB_DATABASE=serveright                                                                                                                         
  DB_USERNAME=root                                                                                                                               
  DB_PASSWORD=your_password                                                                                                                      
                                                                                                                                                 
  Create Database                                                                                                                                
  # Login to MySQL                                                                                                                               
  mysql -u root -p                                                                                                                               
                                                                                                                                                 
  # Create database                                                                                                                              
  CREATE DATABASE serveright;                                                                                                                    
  exit;                                                                                                                                          
                                                                                                                                                 
  Run Migrations and Seeders                                                                                                                     
  php artisan migrate --seed                                                                                                                     
                                                                                                                                                 
  This will create the database tables and populate them with sample data:                                                                       
  - 6 customers with various priorities and arrival times                                                                                        
  - Demonstrates the priority escalation system                                                                                                  
                                                                                                                                                 
  Start Laravel Server                                                                                                                           
  php artisan serve                                                                                                                              
                                                                                                                                                 
  Backend will be available at: http://127.0.0.1:8000                                                                                            
                                                                                                                                                 
  3. Frontend Setup (React)                                                                                                                      
                                                                                                                                                 
  Navigate to Frontend Directory                                                                                                                 
  cd frontend                                                                                                                                    
                                                                                                                                                 
  Install Dependencies                                                                                                                           
  npm install                                                                                                                                    
                                                                                                                                                 
  Start Development Server                                                                                                                       
  npm start                                                                                                                                      
                                                                                                                                                 
  Frontend will be available at: http://localhost:3000                                                                                           
                                                                                                                                                 
  Usage                                                                                                                                          
                                                                                                                                                 
  Accessing the Application                                                                                                                      
                                                                                                                                                 
  1. Open your browser and navigate to http://localhost:3000                                                                                     
  2. You'll see the Dashboard with:                                                                                                              
    - Statistics cards (Total Customers, In Queue)                                                                                               
    - Next in Queue card with "Serve Next" action                                                                                                
    - Top 5 customers in the waiting queue                                                                                                       
                                                                                                                                                 
  Main Features                                                                                                                                  
                                                                                                                                                 
  Dashboard                                                                                                                                      
  - View key metrics at a glance                                                                                                                 
  - See the next customer to serve                                                                                                               
  - One-click "Serve Next Customer" button                                                                                                       
  - View top 5 customers in queue                                                                                                                
  - Click "See all customers" to view complete queue                                                                                             
                                                                                                                                                 
  Queue Management                                                                                                                               
  - View all customers with search functionality                                                                                                 
  - Filter and search by customer name or service                                                                                                
  - Manage customer statuses:                                                                                                                    
    - Waiting → Serve or Cancel                                                                                                                  
    - Being Served → Complete or Return to Queue                                                                                                 
    - Completed/Cancelled → No actions available                                                                                                 
                                                                                                                                                 
  Add New Customer                                                                                                                               
  - Click "+ Add Customer" button                                                                                                                
  - Fill in customer details:                                                                                                                    
    - Customer Name                                                                                                                              
    - Service Required                                                                                                                           
    - Original Priority (Normal/Priority/Emergency)                                                                                              
    - Arrival Time                                                                                                                               
  - Form validation ensures data integrity                                                                                                       
                                                                                                                                                 
  API Endpoints                                                                                                                                  
                                                                                                                                                 
  Base URL                                                                                                                                       
  http://127.0.0.1:8000/api                                                                                                                      
                                                                                                                                                 
  Endpoints                                                                                                                                      
                                                                                                                                                 
  Get All Customers                                                                                                                              
  GET /customers                                                                                                                                 
                                                                                                                                                 
  Response:                                                                                                                                      
  {                                                                                                                                              
    "success": true,                                                                                                                             
    "data": [                                                                                                                                    
      {                                                                                                                                          
        "id": 1,                                                                                                                                 
        "customer_name": "Peter",                                                                                                                
        "service_required": "Consultation",                                                                                                      
        "arrival_time": "2026-08-20T12:45:00.000000Z",                                                                                           
        "original_priority": "Normal",                                                                                                           
        "status": "Waiting",                                                                                                                     
        "created_at": "2026-08-26T10:00:00.000000Z",                                                                                             
        "updated_at": "2026-08-26T10:00:00.000000Z"                                                                                              
      }                                                                                                                                          
    ]                                                                                                                                            
  }                                                                                                                                              
                                                                                                                                                 
  Create Customer                                                                                                                                
  POST /customers                                                                                                                                
  Content-Type: application/json                                                                                                                 
                                                                                                                                                 
  {                                                                                                                                              
    "customer_name": "John Doe",                                                                                                                 
    "service_required": "Check-up",                                                                                                              
    "arrival_time": "2026-08-26T14:30:00",                                                                                                       
    "original_priority": "Normal"                                                                                                                
  }                                                                                                                                              
                                                                                                                                                 
  Response:                                                                                                                                      
  {                                                                                                                                              
    "success": true,                                                                                                                             
    "message": "Customer added successfully",                                                                                                    
    "data": {                                                                                                                                    
      "id": 7,                                                                                                                                   
      "customer_name": "John Doe",                                                                                                               
      ...                                                                                                                                        
    }                                                                                                                                            
  }                                                                                                                                              
                                                                                                                                                 
  Update Customer Status                                                                                                                         
  PATCH /customers/{id}/status                                                                                                                   
  Content-Type: application/json                                                                                                                 
                                                                                                                                                 
  {                                                                                                                                              
    "status": "Being Served"                                                                                                                     
  }                                                                                                                                              
                                                                                                                                                 
  Validation Rules:                                                                                                                              
  - Cannot serve a new customer if one is already being served                                                                                   
  - Status must be one of: Waiting, Being Served, Completed, Cancelled                                                                           
                                                                                                                                                 
  Business Rules                                                                                                                                 
                                                                                                                                                 
  Priority Escalation                                                                                                                            
  1. Normal Priority                                                                                                                             
    - After 60 minutes → Escalates to Priority                                                                                                   
    - After 90 minutes → Escalates to Emergency                                                                                                  
  2. Priority Level                                                                                                                              
    - After 45 minutes → Escalates to Emergency                                                                                                  
  3. Emergency Priority                                                                                                                          
    - Remains Emergency (highest priority)                                                                                                       
                                                                                                                                                 
  Queue Sorting                                                                                                                                  
                                                                                                                                                 
  Customers are sorted by:                                                                                                                       
  1. Effective Priority (Emergency > Priority > Normal)                                                                                          
  2. Arrival Time (Earlier arrivals first)                                                                                                       
  3. ID (Tie-breaker)                                                                                                                            
                                                                                                                                                 
  Service Rules                                                                                                                                  
  - Only one customer can be "Being Served" at a time                                                                                            
  - Attempting to serve a second customer triggers validation error                                                                              
  - Current customer must be Completed or Returned to Queue first
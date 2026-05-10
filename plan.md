Act as a Senior Software Architect, Senior Full-Stack Engineer, Senior Backend Engineer, Senior Frontend Engineer, Senior UI/UX Designer, Senior Database Engineer, Senior Realtime Systems Engineer, Senior Security Engineer, Senior DevOps Engineer, and Senior AI Prompt Engineer.

Build a powerful, production-ready Printing Shop Management System with Appointment Booking for a real business environment.

This must be a real system, not a demo, not a prototype, not a mock project.

Core requirements:
- No mock data
- No dummy data
- No fake services
- No placeholder business logic
- No test-only UI pretending to be functional
- Everything must work with real database operations, real API flows, real validation, and real-time updates

Tech stack:
Frontend:
- React.js
- Modern responsive UI
- Clean component architecture
- Socket.IO client
- React Router
- Axios or Fetch
- Form validation

Backend:
- Node.js
- Express.js
- Socket.IO
- Prisma ORM

Database:
- Neon PostgreSQL

Package manager and scripts:
- Use pnpm only
- All installation commands, setup steps, scripts, and project instructions must use pnpm, not npm and not yarn

System overview:
The system is a Printing Shop Management System with booking appointments and internal employee entry workflow.

Roles:
1. Admin
2. Employee

Main interfaces:
1. Admin Dashboard Interface
2. Employee Interface for Entry Form
3. Booking Portal Interface for customers

High-level business flow:
- Admin logs in and manages the system
- Admin can create service categories and products/services
- Admin can add employees
- Admin can generate QR codes for booking
- Customer scans QR code and is directed to the Booking Portal
- Customer selects service details and appointment details
- Customer submits booking with contact details
- Booking must immediately appear in Admin Dashboard in real time using Socket.IO
- Employee logs in to Entry Form interface
- Employee submits service/product entry
- Entry must immediately reflect in Admin Dashboard in real time using Socket.IO

Build the project as full-stack:
- Frontend folder
- Backend folder
- Shared realtime event structure if needed
- Production-ready environment variable setup
- Clean folder structure
- Scalable architecture
- Modular code organization

==================================================
1. SYSTEM MODULES
==================================================

A. Admin Dashboard
Admin has full access to manage the entire system.

Admin capabilities:
- Secure admin login
- Dashboard overview
- Manage service categories
- Manage products/services
- Add, edit, deactivate, delete employees
- View all bookings
- View booking details
- View customer contact details
- View booking status
- Manage QR code generation for booking portal
- Monitor real-time incoming bookings
- Monitor real-time employee form submissions
- Filter by date, service category, employee, booking status
- Search bookings and employee submissions
- View system activity summary
- View service performance summary
- View appointment schedule
- Update booking status such as:
  - Pending
  - Confirmed
  - In Progress
  - Completed
  - Cancelled

Dashboard cards can include:
- Total bookings
- Today’s bookings
- Total employees
- Total services/categories
- Pending bookings
- Completed bookings
- Recent employee entries
- Upcoming appointments

B. Employee Interface for Entry Form
Employee logs in to access a restricted entry form interface.

Employee capabilities:
- Secure employee login
- Access only their authorized interface
- Fill entry form
- Submit entries to system
- See success confirmation after submission

Employee Entry Form fields:
- Product or Service Name
- Quantity
- Quality
- Unit Price
- Submit Button

Business rule:
- If a service/product is selected, the system should automatically display the correct unit price for the selected quality from the database
- Employee should not manually type unit price unless explicitly allowed by admin policy
- After submit, show a proper success message
- Submission must instantly reflect on Admin Dashboard in real time using Socket.IO

C. Booking Portal Interface
This is the public customer-facing portal accessed through QR code scanning.

Customer flow:
- Customer scans QR code
- QR opens the booking portal directly
- Customer selects required printing service
- Customer selects quality
- Customer selects size
- Customer selects quantity if needed
- Customer selects appointment date
- Customer selects appointment time
- Customer enters contact details
- Customer submits booking
- Booking is stored in database immediately
- Booking appears in Admin Dashboard in real time using Socket.IO

Booking form fields:
- Full Name
- Phone Number
- Optional Email
- Service/Product
- Category
- Quality
- Size
- Quantity
- Preferred Date
- Preferred Time
- Additional Notes
- Submit Button

Booking submission behavior:
- Validate all required fields
- Prevent invalid past date/time booking if business rules require it
- Prevent unavailable slot booking if time-slot logic is implemented
- Show successful booking confirmation
- Send booking instantly to Admin Dashboard through realtime event emission

==================================================
2. REALTIME REQUIREMENTS
==================================================

Use Socket.IO for realtime communication.

Realtime events must include at minimum:
- new_booking_created
- booking_status_updated
- employee_entry_created
- admin_dashboard_summary_updated

Required realtime behavior:
- When customer submits a booking, admin dashboard updates instantly without refresh
- When employee submits entry form, admin dashboard updates instantly without refresh
- Dashboard lists, counters, tables, and summaries must refresh in realtime
- Use proper socket room strategy if needed
- Ensure authentication and authorization for private socket channels
- Reconnect handling must be stable
- Prevent duplicate realtime events
- Use acknowledgement or robust event handling where appropriate

==================================================
3. DATABASE DESIGN
==================================================

Use Neon PostgreSQL with Prisma.

Design normalized database schema for production use.

Suggested entities:
- Admin
- Employee
- ServiceCategory
- Service
- ServiceQualityOption
- ServiceSizeOption
- Booking
- BookingItem or booking details model if needed
- EmployeeEntry
- QRCode
- AuditLog or ActivityLog
- Session or token-related support if needed

Important schema expectations:
- Proper relations
- UUID-based IDs preferred
- CreatedAt and UpdatedAt timestamps
- Status enums where necessary
- Soft delete strategy where appropriate
- Indexes for search and performance
- Uniqueness constraints where appropriate

Examples of business relationships:
- One category has many services
- One service can have many quality options
- One service can have many size options
- One booking belongs to one service or can support multiple items if architecturally better
- One employee can create many entries
- One QR code can map to a booking portal target or service grouping

==================================================
4. AUTHENTICATION AND AUTHORIZATION
==================================================

Build secure authentication for Admin and Employees.

Requirements:
- Separate login handling for Admin and Employee
- Password hashing using bcrypt
- JWT-based auth or secure session-based auth
- Role-based access control
- Protected backend routes
- Protected frontend pages
- Admin role must have full dashboard access
- Employee role must only access employee interface and allowed endpoints
- Public booking portal must not require login

Security requirements:
- Input validation
- Server-side validation
- Sanitization
- Proper CORS configuration
- Helmet middleware
- Secure error handling
- Rate limiting for login and public booking endpoints
- Prevent unauthorized socket connections
- Prevent exposing sensitive data in frontend
- Use environment variables for secrets
- Production-safe logging

==================================================
5. UI/UX REQUIREMENTS
==================================================

Build modern, clean, responsive, professional interfaces.

Required interfaces:
1. Admin Dashboard Interface
2. Employee Login + Employee Entry Form Interface
3. Booking Portal Interface

UI expectations:
- Responsive across desktop, tablet, and mobile
- Clean printing business themed design
- Professional color system
- Accessible forms
- Proper loading states
- Empty states
- Error states
- Success alerts
- Realtime indicators where helpful
- Easy navigation for admin
- Fast workflow for employees
- Simple booking experience for customers scanning QR

Admin dashboard UI sections:
- Sidebar navigation
- Header/topbar
- Stats cards
- Booking table
- Employee submissions table
- Category management
- Employee management
- QR code management
- Appointment schedule section
- Filters and search tools

Employee interface UI:
- Simple login page
- Minimal secure employee workspace
- Fast entry form
- Auto-display unit price
- Clear success message after submit

Booking portal UI:
- Mobile-first design
- Easy service selection
- Date and time picker
- Quality and size selectors
- Contact information section
- Submit confirmation view

==================================================
6. QR CODE BOOKING LOGIC
==================================================

Admin can generate QR codes for booking.

QR code requirements:
- Generate QR code from backend or appropriate service layer
- QR code should link directly to booking portal
- QR code can optionally represent:
  - general booking portal
  - specific category
  - specific service
  - specific branch if future scaling is desired
- Admin can view, download, and manage generated QR codes
- QR code records should be stored in database if needed for management and analytics

Customer experience:
- Scan QR
- Open booking portal
- Select services and appointment details
- Submit booking
- Admin sees booking instantly in dashboard

==================================================
7. BUSINESS RULES
==================================================

Implement real business logic, including:

- Admin can add service categories
- Admin can add employees
- Admin can create services/products under categories
- Service can have different qualities
- Unit price changes depending on selected quality
- Booking must capture real customer contact details
- Customer booking must be stored permanently in database
- Employee entry must store who submitted it and when
- Admin dashboard reflects latest records in realtime
- Prevent incomplete form submissions
- Prevent invalid quantity values
- Prevent invalid service-quality combinations
- Ensure date and time validation for bookings

==================================================
8. API REQUIREMENTS
==================================================

Build structured RESTful APIs with clear route separation.

Suggested route groups:
- /auth
- /admin
- /employees
- /categories
- /services
- /qualities
- /sizes
- /bookings
- /entries
- /qrcodes

Requirements:
- Controller-service-repository pattern if appropriate
- Centralized error handling
- Validation middleware
- Auth middleware
- Role middleware
- Pagination for large lists
- Filtering and sorting support
- Reusable response format
- Production-ready route organization

==================================================
9. PROJECT STRUCTURE
==================================================

Use clean professional folder structures.

Frontend structure should include:
- src/pages
- src/components
- src/layouts
- src/features
- src/hooks
- src/services
- src/context or state
- src/socket
- src/utils

Backend structure should include:
- src/modules
- src/controllers
- src/services
- src/repositories
- src/routes
- src/middlewares
- src/utils
- src/config
- src/socket
- prisma

Keep code modular and maintainable.

==================================================
10. DEVELOPMENT REQUIREMENTS
==================================================

Generate the full implementation with:

- Backend setup
- Frontend setup
- Prisma schema
- Database connection
- Express server
- Socket.IO server integration
- React frontend integration
- Protected routes
- API integration
- Realtime integration
- Validation
- Error handling
- Environment variables
- pnpm commands
- Seed only if absolutely necessary for real admin bootstrapping, but do not use fake/mock business data

Important:
- Do not generate fake example records pretending to be real data
- Do not fill the app with placeholder business entries
- Only include essential bootstrap logic such as creating the first admin account if necessary
- Keep all implementation production-oriented

==================================================
11. OUTPUT FORMAT REQUIRED
==================================================

Build and return the project in a step-by-step production-ready way.

Provide:

1. Full system architecture
2. Frontend folder structure
3. Backend folder structure
4. Prisma schema
5. Database models explanation
6. API route plan
7. Socket.IO event design
8. Authentication and RBAC structure
9. Admin dashboard implementation
10. Employee interface implementation
11. Booking portal implementation
12. QR code generation implementation
13. Realtime data flow implementation
14. Validation and security implementation
15. pnpm install commands
16. pnpm run commands
17. .env example files
18. Deployment considerations
19. Production hardening checklist

==================================================
12. STRICT INSTRUCTIONS
==================================================

- Use React.js for frontend
- Use Node.js + Express.js for backend
- Use Neon PostgreSQL for database
- Use Prisma ORM
- Use Socket.IO for realtime updates
- Use pnpm only
- Build for production use
- No mock data
- No dummy data
- No fake features
- No pseudo implementation
- No incomplete UI pretending to work
- No hardcoded fake dashboard numbers
- No simulated realtime
- No demo-only logic

The final result must be a fully structured, production-grade Printing Shop Management System with:
- Admin dashboard
- Employee entry form interface
- QR code booking system
- Public booking portal
- Real-time updates for bookings and employee submissions

Now generate the complete solution with production-grade thinking, clean architecture, secure coding practices, scalable database design, robust realtime flows, and professional UI/UX structure.

1. Admin Dashboard Interface Color Scheme
Primary Colors
Primary Blue: #2563EB
Used for buttons, highlights, active navigation.
Sidebar Dark Blue: #0F172A
Used for sidebar background.
Accent Blue: #3B82F6
Used for hover effects and interactive elements.
Background Colors
Main Background: #F8FAFC
Dashboard background.
Card Background: #FFFFFF
Dashboard cards, tables, widgets.
Border Color: #E5E7EB
Status Colors (Very important for dashboard)

Pending

#F59E0B

Confirmed

#10B981

In Progress

#3B82F6

Completed

#22C55E

Cancelled

#EF4444
Chart Colors

Booking analytics charts:

Blue: #2563EB
Green: #10B981
Orange: #F59E0B
Purple: #8B5CF6
2. Booking Portal Interface Color Scheme

The booking portal should feel friendly and customer-oriented.

Primary Color
Purple Gradient Start: #7C3AED
Purple Gradient End: #6D28D9

Used in hero section and booking container.

Example gradient

linear-gradient(135deg, #7C3AED, #6D28D9)
Secondary Colors

Booking Form Background

#FFFFFF

Section Background

#F3F4F6

Button Color

#7C3AED

Button Hover

#6D28D9
Text Colors

Primary Text

#111827

Secondary Text

#6B7280

Muted Labels

#9CA3AF
3. Employee Interface Color Scheme

Employee interface should be simple and fast for daily operations.

Primary Color

Employee Panel Green

#047857

Submit Button

#10B981

Submit Hover

#059669
Background

Page Background

#F8FAFC

Card Background

#FFFFFF

Border

#E5E7EB
Success Message

Success Green

#22C55E

Success Background

#DCFCE7

Success Text

#166534
4. Universal Colors Across the System

These colors are reused across all interfaces.

Error

#EF4444

Warning

#F59E0B

Info

#3B82F6

Neutral Grey

#6B7280
5. Recommended Professional SaaS Palette

If you implement in TailwindCSS, the main palette should be:

Primary: #2563EB
Secondary: #7C3AED
Success: #10B981
Warning: #F59E0B
Danger: #EF4444
Background: #F8FAFC
Card: #FFFFFF
Border: #E5E7EB
Text: #111827
6. Professional Typography (Recommended)

Font for system UI: Poppins

Font colors:

Heading

#111827

Body text

#374151
7. Example Tailwind Config
colors: {
  primary: "#2563EB",
  secondary: "#7C3AED",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  background: "#F8FAFC",
  card: "#FFFFFF",
  border: "#E5E7EB",
  text: "#111827"
} 
please follow the /main-ui.png how the layout and the color are used.
Do the project step by step and Do not combined the frontend and backend as once. one after the other
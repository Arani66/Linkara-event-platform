# Admin Dashboard Setup

This document explains how to set up and use the Main Administrator dashboard for approving community admin and sponsor role requests.

## Database Setup

1. **Run the initial database schema:**
   ```bash
   psql $DATABASE_URL -f database/init.sql
   ```

2. **Create the admin user and sample data:**
   ```bash
   psql $DATABASE_URL -f database/seed_admin.sql
   ```

This will create:
- Main admin user with credentials:
  - Email: `nimsararavindu123@gmail.com`
  - Password: `123`
- Two sample pending approval requests (for testing)

## How It Works

### For Regular Users (Sponsors/Community Admins)

1. When a user signs up and selects the role "sponsor" or "community_admin", their account is created but the role is not immediately assigned.
2. An approval request is automatically created in the `approval_requests` table with status "pending".
3. The user must wait for admin approval before gaining access to their requested role features.

### For Main Admin

1. Login with the admin credentials: `nimsararavindu123@gmail.com` / `123`
2. After successful login, you'll be automatically redirected to the Admin Dashboard
3. The dashboard opens with the **Approvals** section by default, showing all pending approval requests with:
   - User's name and email
   - Requested role (sponsor or community_admin)
   - Company name (for sponsors) or Club name (for community admins)
   - Proof of community/business documentation
   - Request submission date

4. For each request, you can:
   - **Approve**: Grants the user their requested role and updates their account
   - **Reject**: Denies the request without assigning the role

## API Endpoints

### Admin Endpoints (Require admin authentication)

- `GET /api/admin/approval-requests` - Get all pending approval requests
- `POST /api/admin/approval-requests/:id/approve` - Approve a request
- `POST /api/admin/approval-requests/:id/reject` - Reject a request

All admin endpoints require a valid JWT token with admin privileges in the Authorization header:
```
Authorization: Bearer <token>
```

## Database Tables

### Users Table
- Added `is_admin` column (boolean) - Marks user as admin
- Added `is_approved` column (boolean) - Indicates if user role is approved

### Approval Requests Table
New table to track role approval requests:
- `id` - Request ID
- `user_id` - Reference to user
- `requested_role` - Role being requested (sponsor/community_admin)
- `company_name` - For sponsors
- `club_name` - For community admins
- `proof_of_community` - Documentation proof
- `status` - Request status (pending/approved/rejected)
- `created_at` - Request creation time
- `reviewed_at` - When admin reviewed
- `reviewed_by` - Which admin reviewed

## Testing the System

1. Start the backend server:
   ```bash
   cd backend
   npm install
   npm run dev
   ```

2. Start the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. Login as admin:
   - Navigate to the application
   - Click "Sign In"
   - Use credentials: `nimsararavindu123@gmail.com` / `123`
   - You should see the Admin Dashboard with sample requests

4. Test approval flow:
   - Try approving or rejecting the sample requests
   - The requests should disappear from the list after processing

## Notes

- Only users with `is_admin = true` can access the admin dashboard
- Approved users get their requested role assigned to their account
- Rejected requests remain in the database but are hidden from the pending list
- The admin user is pre-configured and cannot be changed through the UI


-hjkljl
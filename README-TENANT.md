# Multi-Tenant & Role-Based Access Control Implementation

## Overview

This e-Tix platform now implements a **multi-tenant architecture with role-based access control (RBAC)**. Each bus company (operator) is treated as a tenant, and all data operations are automatically scoped to the correct tenant based on the logged-in user.

## Key Features

### 1. **Authentication System**
- Login page at `/login`
- User roles: `platform_admin`, `operator_admin`, `operator_staff`, `passenger`
- Each operator user belongs to a specific tenant (bus company)
- Platform admin has no tenant (global access)

### 2. **Tenant Isolation**
- Operators can **only** see and manage data for their own company
- Data is automatically filtered by tenant ID
- Platform admin can see all tenants
- Cross-tenant access is blocked

### 3. **Role-Based Access Control**
- **Platform Admin**: Full access to all tenants, can approve/reject/delete operators
- **Operator Admin**: Full access within their own tenant (company)
- **Operator Staff**: Limited access within their tenant (future: can be restricted further)
- **Passenger**: Public access only (no operator panels)

## How to Use

### Login
1. Navigate to `/login`
2. Select a user from the list or use quick login buttons
3. System automatically redirects based on role:
   - Platform Admin → `/admin`
   - Operator Admin/Staff → `/operator`
   - Passenger → `/` (homepage)

### Tenant Scoping
- When an operator logs in, they automatically see only their company's data
- The tenant (company) is set from the user's `tenantId`
- No way to switch to another company's data

### Platform Admin Features
- View all operators (approved, pending, rejected)
- Approve/reject/delete operators
- Manage commissions across all tenants
- Platform-wide statistics

### Operator Features (Scoped to Tenant)
- View only their own buses, schedules, bookings
- Manage only their own fleet and schedules
- See only their own revenue and statistics
- Cannot access other operators' data

## Security Implementation

### Authentication Checks
- All protected pages check if user is logged in
- Role checks prevent unauthorized access
- Redirects to `/login` if not authenticated

### Tenant Scoping
- All data queries filter by tenant ID
- Server-side validation (simulated with client-side checks)
- UI cannot bypass tenant restrictions

### Data Filtering
- Uses `filterByTenant()` utility function
- Validates tenant access before operations
- Blocks cross-tenant data access

## Files Structure

```
lib/
  auth.ts              # Authentication & authorization utilities
  tenant-scope.ts      # Tenant scoping utilities

app/
  login/
    page.tsx          # Login page
  admin/
    page.tsx          # Platform admin dashboard (protected)
  operator/
    page.tsx          # Operator dashboard (tenant-scoped)
    schedules/        # Schedule management (tenant-scoped)
    fleet/           # Fleet management (tenant-scoped)
    verify/          # Ticket verification (tenant-scoped)
```

## Testing Multi-Tenant Isolation

1. **Login as Selam Bus Admin** (`op1_admin`)
   - Should only see Selam Bus data
   - Cannot see Sky Bus or other operators' data

2. **Login as Sky Bus Admin** (`op2_admin`)
   - Should only see Sky Bus data
   - Cannot see Selam Bus or other operators' data

3. **Login as Platform Admin**
   - Should see ALL operators
   - Can manage all tenants
   - Can approve/reject/delete any operator

4. **Test Cross-Tenant Access**
   - Try accessing another company's resource via URL manipulation
   - Should be blocked with "Access denied" message

## Future Enhancements

- [ ] Add operator staff role with limited permissions
- [ ] Implement tenant locking (disable company access)
- [ ] Add audit logging for all tenant operations
- [ ] Add tenant-specific branding/permissions
- [ ] Implement proper server-side API authentication
- [ ] Add tenant isolation at database level

## Notes

- Currently using localStorage for authentication (demo purposes)
- In production, use proper JWT tokens or session management
- All tenant checks are client-side for now
- Server-side API routes should also enforce tenant scoping in production


// Tenant scoping utilities
// Ensures all data operations are scoped to the correct tenant

import { User, getCurrentUser } from './auth';

// Filter data by tenant
export function filterByTenant<T extends { operatorId?: string; busId?: string; scheduleId?: string }>(
  data: T[],
  user: User | null,
  getTenantId: (item: T) => string | undefined
): T[] {
  if (!user) return [];
  
  // Platform admin sees all
  if (user.role === 'platform_admin') return data;
  
  // Operators see only their tenant
  if (!user.tenantId) return [];
  
  return data.filter(item => {
    const itemTenantId = getTenantId(item);
    return itemTenantId === user.tenantId;
  });
}

// Ensure resource belongs to tenant before operations
export function validateTenantAccess(
  user: User | null,
  resourceTenantId: string | undefined
): boolean {
  if (!user) return false;
  
  // Platform admin can access all
  if (user.role === 'platform_admin') return true;
  
  // Operators can only access their tenant
  return user.tenantId === resourceTenantId;
}

// Get tenant ID from bus ID
export async function getTenantFromBus(busId: string): Promise<string | null> {
  // In production, this would query the database
  // For now, we'll import buses and find the tenant
  const { buses } = await import('@/data/mockData');
  const bus = buses.find(b => b.id === busId);
  return bus?.operatorId || null;
}

// Get tenant ID from schedule ID
export async function getTenantFromSchedule(scheduleId: string): Promise<string | null> {
  const { schedules, buses } = await import('@/data/mockData');
  const schedule = schedules.find(s => s.id === scheduleId);
  if (!schedule) return null;
  
  const bus = buses.find(b => b.id === schedule.busId);
  return bus?.operatorId || null;
}

// Auto-assign tenant to new resource
export function assignTenant(user: User | null): string | null {
  if (!user) return null;
  
  // Platform admin cannot create tenant-scoped resources directly
  // They should use tenant admin interface
  
  // Operators auto-assign their tenant
  return user.tenantId || null;
}


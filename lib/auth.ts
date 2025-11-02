// Simple authentication and authorization system
// In production, this would integrate with a proper auth service

export type UserRole = 'platform_admin' | 'operator_admin' | 'operator_staff' | 'passenger';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  tenantId?: string; // undefined for platform_admin, required for operators
}

// Mock users for demonstration
export const mockUsers: User[] = [
  {
    id: 'admin1',
    email: 'admin@etix.com',
    name: 'Platform Admin',
    role: 'platform_admin',
  },
  {
    id: 'op1_admin',
    email: 'admin@selambus.com',
    name: 'Selam Admin',
    role: 'operator_admin',
    tenantId: 'op1',
  },
  {
    id: 'op2_admin',
    email: 'admin@skybus.com',
    name: 'Sky Bus Admin',
    role: 'operator_admin',
    tenantId: 'op2',
  },
];

// Get all users (mock + custom)
export function getAllUsers(): User[] {
  if (typeof window === 'undefined') return mockUsers;
  
  const customUsersStr = localStorage.getItem('customUsers');
  let customUsers: User[] = [];
  
  if (customUsersStr) {
    try {
      customUsers = JSON.parse(customUsersStr);
    } catch {
      customUsers = [];
    }
  }
  
  // Combine mock users with custom users, avoiding duplicates
  const allUserIds = new Set([...mockUsers.map(u => u.id), ...customUsers.map(u => u.id)]);
  return [
    ...mockUsers,
    ...customUsers.filter(u => !allUserIds.has(u.id) || !mockUsers.find(mu => mu.id === u.id))
  ];
}

// Get current user from session/localStorage (simulated)
export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  
  const userStr = localStorage.getItem('currentUser');
  if (!userStr) return null;
  
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}

// Set current user (simulated login)
export function setCurrentUser(user: User | null) {
  if (typeof window === 'undefined') return;
  
  if (user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
  } else {
    localStorage.removeItem('currentUser');
  }
}

// Create operator admin user when operator is approved
export function createOperatorUser(operatorId: string, companyName: string, email: string): User {
  const userId = `op${operatorId}_admin`;
  
  // Check if user already exists
  const allUsers = getAllUsers();
  const existingUser = allUsers.find(u => u.id === userId || u.tenantId === operatorId);
  
  if (existingUser) {
    return existingUser;
  }
  
  const newUser: User = {
    id: userId,
    email: email || `admin@${companyName.toLowerCase().replace(/\s+/g, '')}.com`,
    name: `${companyName} Admin`,
    role: 'operator_admin',
    tenantId: operatorId,
  };
  
  // Save to localStorage
  const customUsers = allUsers.filter(u => !mockUsers.find(mu => mu.id === u.id));
  customUsers.push(newUser);
  localStorage.setItem('customUsers', JSON.stringify(customUsers));
  
  return newUser;
}

// Check if user can access tenant data
export function canAccessTenant(user: User | null, tenantId: string): boolean {
  if (!user) return false;
  
  // Platform admin can access all tenants
  if (user.role === 'platform_admin') return true;
  
  // Operators can only access their own tenant
  return user.tenantId === tenantId;
}

// Check if user has role permission
export function hasRole(user: User | null, ...roles: UserRole[]): boolean {
  if (!user) return false;
  return roles.includes(user.role);
}


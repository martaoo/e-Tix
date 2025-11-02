'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getAllUsers, setCurrentUser, type User } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [availableUsers, setAvailableUsers] = useState<User[]>(getAllUsers());

  // Refresh users list when component mounts (in case new operators were approved)
  useEffect(() => {
    setAvailableUsers(getAllUsers());
    
    // Listen for storage changes (when admin approves new operator)
    const handleStorageChange = () => {
      setAvailableUsers(getAllUsers());
    };
    
    window.addEventListener('storage', handleStorageChange);
    // Also check periodically (in case same-tab updates)
    const interval = setInterval(handleStorageChange, 1000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    
    // Redirect based on role
    if (user.role === 'platform_admin') {
      router.push('/admin');
    } else if (user.role === 'operator_admin' || user.role === 'operator_staff') {
      router.push('/operator');
    } else {
      router.push('/');
    }
  };

  const handleQuickLogin = () => {
    if (!selectedUser) {
      alert('Please select a user');
      return;
    }
    
    const user = availableUsers.find(u => u.id === selectedUser);
    if (user) {
      handleLogin(user);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
        <h1 className="text-3xl font-bold text-primary-600 mb-2 text-center">e-Tix</h1>
        <p className="text-gray-600 text-center mb-8">Login to continue</p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select User Role (Demo)
            </label>
            <select
              value={selectedUser}
              onChange={e => setSelectedUser(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="">-- Select User --</option>
              <optgroup label="Platform Admin">
                {availableUsers.filter(u => u.role === 'platform_admin').map(user => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.email})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Operator Admins">
                {availableUsers.filter(u => u.role === 'operator_admin').map(user => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.email}) - Tenant: {user.tenantId}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <button
            onClick={handleQuickLogin}
            className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700"
          >
            Login
          </button>

          <div className="border-t pt-4">
            <p className="text-sm text-gray-600 mb-3">Quick Login (Click directly):</p>
            
            {/* Platform Admins */}
            {availableUsers.filter(u => u.role === 'platform_admin').length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-700 mb-2">Platform Admin</p>
                <div className="space-y-2">
                  {availableUsers.filter(u => u.role === 'platform_admin').map(user => (
                    <button
                      key={user.id}
                      onClick={() => handleLogin(user)}
                      className="w-full text-left px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-primary-300 transition-colors"
                    >
                      <div className="font-medium">{user.name}</div>
                      <div className="text-xs text-gray-500">{user.email}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Operator Admins */}
            {availableUsers.filter(u => u.role === 'operator_admin').length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-700 mb-2">Bus Company Admins ({availableUsers.filter(u => u.role === 'operator_admin').length})</p>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {availableUsers.filter(u => u.role === 'operator_admin').map(user => (
                    <button
                      key={user.id}
                      onClick={() => handleLogin(user)}
                      className="w-full text-left px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-primary-300 transition-colors"
                    >
                      <div className="font-medium">{user.name}</div>
                      <div className="text-xs text-gray-500">
                        {user.email}
                        {user.tenantId && ` • ${user.tenantId}`}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={() => router.push('/')}
              className="text-primary-600 hover:text-primary-700 text-sm"
            >
              Continue as Guest (Passenger)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


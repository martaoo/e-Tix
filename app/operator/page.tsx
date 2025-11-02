'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { schedules, buses, routes, bookings, operators } from '@/data/mockData';
import { getCurrentUser, canAccessTenant, hasRole } from '@/lib/auth';
import { filterByTenant } from '@/lib/tenant-scope';
import Link from 'next/link';

export default function OperatorDashboard() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  const [selectedOperator, setSelectedOperator] = useState<string>('');
  const [operatorBookings, setOperatorBookings] = useState<any[]>([]);
  const [operatorSchedules, setOperatorSchedules] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalRevenue: 0,
    todayBookings: 0,
    todayRevenue: 0,
  });

  // Check authentication and set tenant
  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      router.push('/login');
      return;
    }

    // Only operator roles can access this page
    if (!hasRole(user, 'operator_admin', 'operator_staff')) {
      alert('Access denied. Operator access only.');
      router.push('/login');
      return;
    }

    setCurrentUser(user);
    
    // Set tenant from user (operators can only see their own tenant)
    if (user.tenantId) {
      setSelectedOperator(user.tenantId);
    }
  }, [router]);

  // Load data scoped to tenant
  useEffect(() => {
    if (!selectedOperator || !currentUser) return;
    // Enforce tenant scoping - only show data for this operator's tenant
    if (!canAccessTenant(currentUser, selectedOperator)) {
      alert('Access denied. You do not have permission to view this tenant data.');
      router.push('/login');
      return;
    }

    // Get operator's buses (already scoped by operatorId which equals tenantId)
    const operatorBuses = buses.filter(b => b.operatorId === selectedOperator);
    const operatorBusIds = operatorBuses.map(b => b.id);

    // Get schedules for operator's buses
    const opSchedules = schedules.filter(s => operatorBusIds.includes(s.busId));
    setOperatorSchedules(opSchedules);

    // Get bookings for operator's schedules (tenant-scoped)
    const opScheduleIds = opSchedules.map(s => s.id);
    const allOperatorBookings = bookings
      .filter(b => opScheduleIds.includes(b.scheduleId))
      .map(booking => {
        const schedule = schedules.find(s => s.id === booking.scheduleId);
        const bus = operatorBuses.find(b => b.id === schedule?.busId);
        const route = routes.find(r => r.id === schedule?.routeId);
        return { ...booking, schedule, bus, route };
      });
    
    // Additional tenant filtering for safety
    const opBookings = filterByTenant(
      allOperatorBookings,
      currentUser,
      (item) => item.bus?.operatorId
    );
    setOperatorBookings(opBookings);

    // Calculate stats
    const today = new Date().toISOString().split('T')[0];
    const todayBookings = opBookings.filter(b => 
      new Date(b.createdAt).toISOString().split('T')[0] === today
    );

    setStats({
      totalBookings: opBookings.length,
      totalRevenue: opBookings.reduce((sum, b) => sum + b.price, 0),
      todayBookings: todayBookings.length,
      todayRevenue: todayBookings.reduce((sum, b) => sum + b.price, 0),
    });
  }, [selectedOperator, currentUser, router]);

  const currentOperator = operators.find(o => o.id === selectedOperator);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-primary-600">e-Tix Operator Dashboard</h1>
            <Link href="/" className="text-primary-600 hover:text-primary-700">
              View Public Site
            </Link>
          </div>
          {currentOperator && (
            <p className="text-gray-600 mt-2">
              Logged in as: <span className="font-semibold">{currentOperator.companyName}</span>
            </p>
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Company Header - Tenant Scoped */}
        {!currentOperator ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
            <p className="text-red-800">Loading company information...</p>
          </div>
        ) : (
          <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg shadow-lg p-6 mb-6 text-white">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm opacity-90 mb-1">Logged in as {currentUser?.name}</p>
                <h2 className="text-3xl font-bold">{currentOperator.companyName}</h2>
                <div className="mt-2 flex gap-4 text-sm">
                  <span>📧 {currentOperator.email}</span>
                  <span>📞 {currentOperator.phone}</span>
                  <span className="px-2 py-1 bg-white/20 rounded text-xs">
                    {currentUser?.role?.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <button
                  onClick={() => {
                    localStorage.removeItem('currentUser');
                    router.push('/login');
                  }}
                  className="px-4 py-2 border border-white/30 rounded-lg bg-white/10 backdrop-blur text-white hover:bg-white/20"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Company Stats Summary */}
        {currentOperator && (
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <p className="text-sm text-gray-600 mb-1">Your Company Information</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Total Buses:</span>
                    <span className="font-semibold ml-2">
                      {buses.filter(b => b.operatorId === selectedOperator).length}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Active Schedules:</span>
                    <span className="font-semibold ml-2">{operatorSchedules.length}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Total Bookings:</span>
                    <span className="font-semibold ml-2">{stats.totalBookings}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Total Revenue:</span>
                    <span className="font-semibold ml-2 text-green-600">ETB {stats.totalRevenue}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm mb-1">Total Bookings</p>
            <p className="text-3xl font-bold text-primary-600">{stats.totalBookings}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm mb-1">Total Revenue</p>
            <p className="text-3xl font-bold text-green-600">ETB {stats.totalRevenue}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm mb-1">Today's Bookings</p>
            <p className="text-3xl font-bold text-blue-600">{stats.todayBookings}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm mb-1">Today's Revenue</p>
            <p className="text-3xl font-bold text-purple-600">ETB {stats.todayRevenue}</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b">
            <nav className="flex -mb-px">
              <button className="px-6 py-3 border-b-2 border-primary-600 text-primary-600 font-semibold">
                Dashboard
              </button>
              <Link
                href="/operator/schedules"
                className="px-6 py-3 text-gray-600 hover:text-primary-600"
              >
                Schedules
              </Link>
              <Link
                href="/operator/fleet"
                className="px-6 py-3 text-gray-600 hover:text-primary-600"
              >
                Fleet Management
              </Link>
              <Link
                href="/operator/verify"
                className="px-6 py-3 text-gray-600 hover:text-primary-600"
              >
                Verify Tickets
              </Link>
            </nav>
          </div>
        </div>

        {/* Recent Bookings - Only for Selected Company */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">
              Recent Bookings - {currentOperator?.companyName}
            </h2>
            <span className="text-sm text-gray-600">
              Showing {operatorBookings.length} total booking{operatorBookings.length !== 1 ? 's' : ''}
            </span>
          </div>
          {operatorBookings.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg mb-2">No bookings yet</p>
              <p className="text-sm">Bookings for {currentOperator?.companyName} will appear here</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Passenger</th>
                    <th className="text-left py-3 px-4">Route</th>
                    <th className="text-left py-3 px-4">Date</th>
                    <th className="text-left py-3 px-4">Bus</th>
                    <th className="text-left py-3 px-4">Amount</th>
                    <th className="text-left py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {operatorBookings.slice(0, 20).map(booking => (
                    <tr key={booking.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium">{booking.passengerName}</td>
                      <td className="py-3 px-4">
                        {booking.route?.from} → {booking.route?.to}
                      </td>
                      <td className="py-3 px-4">
                        {new Date(booking.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {booking.bus?.busName || 'N/A'}
                      </td>
                      <td className="py-3 px-4 font-semibold">ETB {booking.price}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          booking.status === 'paid'
                            ? 'bg-green-100 text-green-800'
                            : booking.status === 'cancelled'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {operatorBookings.length > 20 && (
                <p className="text-center text-sm text-gray-500 mt-4">
                  Showing 20 of {operatorBookings.length} bookings
                </p>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}


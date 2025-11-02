'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { schedules as initialSchedules, buses, routes, operators } from '@/data/mockData';
import { Schedule } from '@/types';
import { getCurrentUser, hasRole, canAccessTenant } from '@/lib/auth';
import Link from 'next/link';

export default function SchedulesPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  const [selectedOperator, setSelectedOperator] = useState<string>('');
  const [operatorSchedules, setOperatorSchedules] = useState<any[]>([]);
  const [allSchedules, setAllSchedules] = useState<Schedule[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [formData, setFormData] = useState({
    busId: '',
    routeId: '',
    date: '',
    departureTime: '',
    arrivalTime: '',
    price: '',
    availableSeats: '',
    status: 'scheduled' as const,
  });

  // Check authentication
  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      router.push('/login');
      return;
    }

    if (!hasRole(user, 'operator_admin', 'operator_staff')) {
      alert('Access denied. Operator access only.');
      router.push('/login');
      return;
    }

    setCurrentUser(user);
    
    // Set tenant from user
    if (user.tenantId) {
      setSelectedOperator(user.tenantId);
    }
  }, [router]);

  // Load schedules from localStorage or use initial mock data
  useEffect(() => {
    if (!selectedOperator) return;
    const storedSchedules = localStorage.getItem('customSchedules');
    if (storedSchedules) {
      try {
        const customSchedules = JSON.parse(storedSchedules);
        // Combine mock data schedules with custom schedules
        setAllSchedules([...initialSchedules, ...customSchedules]);
      } catch (e) {
        setAllSchedules(initialSchedules);
      }
    } else {
      setAllSchedules(initialSchedules);
    }
  }, []);

  // Update operator schedules when operator or all schedules change
  useEffect(() => {
    const operatorBuses = buses.filter(b => b.operatorId === selectedOperator);
    const operatorBusIds = operatorBuses.map(b => b.id);
    const opSchedules = allSchedules
      .filter(s => operatorBusIds.includes(s.busId))
      .map(sch => {
        const bus = buses.find(b => b.id === sch.busId);
        const route = routes.find(r => r.id === sch.routeId);
        return { ...sch, bus, route };
      })
      .sort((a, b) => {
        // Sort by date, then by departure time
        const dateCompare = new Date(a.date).getTime() - new Date(b.date).getTime();
        if (dateCompare !== 0) return dateCompare;
        return a.departureTime.localeCompare(b.departureTime);
      });
    setOperatorSchedules(opSchedules);
  }, [selectedOperator, allSchedules]);

  const getOperatorBuses = () => {
    return buses.filter(b => b.operatorId === selectedOperator);
  };

  const getOperatorRoutes = () => {
    const operatorBuses = getOperatorBuses();
    const routeIds = new Set(operatorBuses.map(b => b.id));
    // Return routes that have buses from this operator
    // For simplicity, return all routes
    return routes;
  };

  const openAddModal = () => {
    setEditingSchedule(null);
    const operatorBuses = getOperatorBuses();
    setFormData({
      busId: operatorBuses[0]?.id || '',
      routeId: routes[0]?.id || '',
      date: new Date().toISOString().split('T')[0],
      departureTime: '08:00',
      arrivalTime: '14:00',
      price: '400',
      availableSeats: operatorBuses[0]?.capacity.toString() || '45',
      status: 'scheduled',
    });
    setShowModal(true);
  };

  const openEditModal = (schedule: any) => {
    setEditingSchedule(schedule);
    setFormData({
      busId: schedule.busId,
      routeId: schedule.routeId,
      date: schedule.date,
      departureTime: schedule.departureTime,
      arrivalTime: schedule.arrivalTime,
      price: schedule.price.toString(),
      availableSeats: schedule.availableSeats.toString(),
      status: schedule.status,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingSchedule(null);
    setFormData({
      busId: '',
      routeId: '',
      date: '',
      departureTime: '',
      arrivalTime: '',
      price: '',
      availableSeats: '',
      status: 'scheduled',
    });
  };

  const handleSave = () => {
    if (!formData.busId || !formData.routeId || !formData.date || !formData.departureTime || !formData.arrivalTime || !formData.price) {
      alert('Please fill in all required fields');
      return;
    }

    const selectedBus = buses.find(b => b.id === formData.busId);
    if (!selectedBus) {
      alert('Please select a valid bus');
      return;
    }

    if (parseInt(formData.availableSeats) > selectedBus.capacity) {
      alert(`Available seats cannot exceed bus capacity (${selectedBus.capacity})`);
      return;
    }

    if (editingSchedule) {
      // Update existing schedule
      const updatedSchedules = allSchedules.map(sch => {
        if (sch.id === editingSchedule.id) {
          return {
            ...sch,
            busId: formData.busId,
            routeId: formData.routeId,
            date: formData.date,
            departureTime: formData.departureTime,
            arrivalTime: formData.arrivalTime,
            price: parseInt(formData.price),
            availableSeats: parseInt(formData.availableSeats),
            status: formData.status,
          };
        }
        return sch;
      });
      setAllSchedules(updatedSchedules);
      
      // Separate custom schedules (those not in initial mock data)
      const customSchedules = updatedSchedules.filter(
        sch => !initialSchedules.find(s => s.id === sch.id)
      );
      localStorage.setItem('customSchedules', JSON.stringify(customSchedules));
    } else {
      // Add new schedule
      const newId = `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const newSchedule: Schedule = {
        id: newId,
        busId: formData.busId,
        routeId: formData.routeId,
        date: formData.date,
        departureTime: formData.departureTime,
        arrivalTime: formData.arrivalTime,
        price: parseInt(formData.price),
        availableSeats: parseInt(formData.availableSeats),
        status: formData.status,
      };

      const updatedSchedules = [...allSchedules, newSchedule];
      setAllSchedules(updatedSchedules);
      
      // Save custom schedules to localStorage
      const customSchedules = updatedSchedules.filter(
        sch => !initialSchedules.find(s => s.id === sch.id)
      );
      localStorage.setItem('customSchedules', JSON.stringify(customSchedules));
    }

    closeModal();
  };

  const handleDelete = (scheduleId: string) => {
    if (!confirm('Are you sure you want to delete this schedule?')) {
      return;
    }

    // Only allow deleting custom schedules (not mock data)
    const isMockSchedule = initialSchedules.find(s => s.id === scheduleId);
    if (isMockSchedule) {
      alert('Cannot delete system-generated schedules. You can only delete schedules you created.');
      return;
    }

    const updatedSchedules = allSchedules.filter(sch => sch.id !== scheduleId);
    setAllSchedules(updatedSchedules);
    
    // Update localStorage
    const customSchedules = updatedSchedules.filter(
      sch => !initialSchedules.find(s => s.id === sch.id)
    );
    localStorage.setItem('customSchedules', JSON.stringify(customSchedules));
  };

  const handleBusChange = (busId: string) => {
    const selectedBus = buses.find(b => b.id === busId);
    if (selectedBus && !formData.availableSeats) {
      setFormData({
        ...formData,
        busId,
        availableSeats: selectedBus.capacity.toString(),
      });
    } else {
      setFormData({ ...formData, busId });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-primary-600">Manage Schedules</h1>
            <Link href="/operator" className="text-primary-600 hover:text-primary-700">
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Company Header */}
        {(() => {
          const currentOperator = operators.find(o => o.id === selectedOperator);
          return (
            <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg shadow-lg p-6 mb-6 text-white">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm opacity-90 mb-1">Managing Schedules For</p>
                  <h2 className="text-3xl font-bold">{currentOperator?.companyName || 'Select Company'}</h2>
                  <div className="mt-2 flex gap-4 text-sm">
                    <span>📧 {currentOperator?.email}</span>
                    <span>📞 {currentOperator?.phone}</span>
                  </div>
                </div>
                <div className="text-right">
                  <label className="block text-sm opacity-90 mb-2">
                    Switch Company
                  </label>
                  <select
                    value={selectedOperator}
                    onChange={e => {
                      setSelectedOperator(e.target.value);
                      closeModal();
                    }}
                    className="px-4 py-2 border border-white/30 rounded-lg bg-white/10 backdrop-blur text-white focus:bg-white focus:text-gray-900"
                    style={{ colorScheme: 'dark' }}
                  >
                    {operators.filter(o => o.status === 'approved').map(op => (
                      <option key={op.id} value={op.id} style={{ color: '#000' }}>
                        {op.companyName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          );
        })()}

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-bold">
                {operators.find(o => o.id === selectedOperator)?.companyName} Schedules
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Total: {operatorSchedules.length} schedule{operatorSchedules.length !== 1 ? 's' : ''}
              </p>
            </div>
            <button
              onClick={openAddModal}
              className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 font-semibold"
            >
              + Add New Schedule
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Route</th>
                  <th className="text-left py-3 px-4">Bus</th>
                  <th className="text-left py-3 px-4">Date</th>
                  <th className="text-left py-3 px-4">Departure</th>
                  <th className="text-left py-3 px-4">Arrival</th>
                  <th className="text-left py-3 px-4">Price</th>
                  <th className="text-left py-3 px-4">Available Seats</th>
                  <th className="text-left py-3 px-4">Status</th>
                  <th className="text-left py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {operatorSchedules.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-gray-500">
                      No schedules found. Click "Add New Schedule" to create one.
                    </td>
                  </tr>
                ) : (
                  operatorSchedules.map(schedule => {
                    const isCustom = !initialSchedules.find(s => s.id === schedule.id);
                    return (
                      <tr key={schedule.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">
                          {schedule.route?.from} → {schedule.route?.to}
                          {isCustom && (
                            <span className="ml-2 text-xs text-blue-600">(Custom)</span>
                          )}
                        </td>
                        <td className="py-3 px-4">{schedule.bus?.busName}</td>
                        <td className="py-3 px-4">
                          {new Date(schedule.date).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4">{schedule.departureTime}</td>
                        <td className="py-3 px-4">{schedule.arrivalTime}</td>
                        <td className="py-3 px-4">ETB {schedule.price}</td>
                        <td className="py-3 px-4">{schedule.availableSeats}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            schedule.status === 'scheduled'
                              ? 'bg-green-100 text-green-800'
                              : schedule.status === 'completed'
                              ? 'bg-gray-100 text-gray-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {schedule.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() => openEditModal(schedule)}
                            className="text-primary-600 hover:text-primary-700 mr-2 font-medium"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(schedule.id)}
                            className="text-red-600 hover:text-red-700 font-medium"
                            disabled={!isCustom}
                            title={!isCustom ? 'Cannot delete system schedules' : 'Delete schedule'}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold">
                {editingSchedule ? 'Edit Schedule' : 'Add New Schedule'}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bus *
                  </label>
                  <select
                    value={formData.busId}
                    onChange={e => handleBusChange(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    required
                  >
                    <option value="">Select Bus</option>
                    {getOperatorBuses().map(bus => (
                      <option key={bus.id} value={bus.id}>
                        {bus.busName} ({bus.plateNumber}) - {bus.capacity} seats
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Route *
                  </label>
                  <select
                    value={formData.routeId}
                    onChange={e => setFormData({ ...formData, routeId: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    required
                  >
                    <option value="">Select Route</option>
                    {routes.map(route => (
                      <option key={route.id} value={route.id}>
                        {route.from} → {route.to}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date *
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status *
                  </label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Departure Time *
                  </label>
                  <input
                    type="time"
                    value={formData.departureTime}
                    onChange={e => setFormData({ ...formData, departureTime: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Arrival Time *
                  </label>
                  <input
                    type="time"
                    value={formData.arrivalTime}
                    onChange={e => setFormData({ ...formData, arrivalTime: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price (ETB) *
                  </label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={e => setFormData({ ...formData, price: e.target.value })}
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Available Seats *
                  </label>
                  <input
                    type="number"
                    value={formData.availableSeats}
                    onChange={e => setFormData({ ...formData, availableSeats: e.target.value })}
                    min="1"
                    max={buses.find(b => b.id === formData.busId)?.capacity || 999}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    required
                  />
                  {formData.busId && (
                    <p className="text-xs text-gray-500 mt-1">
                      Bus capacity: {buses.find(b => b.id === formData.busId)?.capacity || 0} seats
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={closeModal}
                  className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700"
                >
                  {editingSchedule ? 'Update Schedule' : 'Create Schedule'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

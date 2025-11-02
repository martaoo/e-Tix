'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { operators as initialOperators, bookings, commissions } from '@/data/mockData';
import { Operator } from '@/types';
import { getCurrentUser, hasRole, createOperatorUser } from '@/lib/auth';
import Link from 'next/link';

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'operators' | 'commissions'>('overview');
  const [operators, setOperators] = useState<Operator[]>(initialOperators);
  const [currentUser, setCurrentUser] = useState(getCurrentUser());

  // Check authentication - only platform admin can access
  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      router.push('/login');
      return;
    }

    if (!hasRole(user, 'platform_admin')) {
      alert('Access denied. Platform admin access required.');
      router.push('/login');
      return;
    }

    setCurrentUser(user);
  }, [router]);
  const [showAddOperatorModal, setShowAddOperatorModal] = useState(false);
  const [newOperatorForm, setNewOperatorForm] = useState({
    companyName: '',
    email: '',
    phone: '',
  });

  // Load operators from localStorage on mount
  useEffect(() => {
    const storedOperators = localStorage.getItem('customOperators');
    if (storedOperators) {
      try {
        const customOperators = JSON.parse(storedOperators);
        // Combine initial operators with custom ones, avoiding duplicates
        const allOperatorIds = new Set([...initialOperators.map(o => o.id), ...customOperators.map((o: Operator) => o.id)]);
        const combinedOperators = [
          ...initialOperators,
          ...customOperators.filter((o: Operator) => !allOperatorIds.has(o.id))
        ];
        setOperators(combinedOperators);
      } catch (e) {
        console.error('Error loading operators:', e);
      }
    }
  }, []);

  // Save operators to localStorage whenever they change
  useEffect(() => {
    const customOperators = operators.filter(
      op => !initialOperators.find(io => io.id === op.id)
    );
    localStorage.setItem('customOperators', JSON.stringify(customOperators));
  }, [operators]);

  const pendingOperators = operators.filter(o => o.status === 'pending');
  const approvedOperators = operators.filter(o => o.status === 'approved');
  const rejectedOperators = operators.filter(o => o.status === 'rejected');
  const totalRevenue = bookings.filter(b => b.status === 'paid').reduce((sum, b) => sum + b.price, 0);
  const totalCommission = commissions.filter(c => c.status === 'pending').reduce((sum, c) => sum + c.commissionAmount, 0);
  const totalBookings = bookings.length;

  const handleApproveOperator = (operatorId: string) => {
    if (!confirm('Are you sure you want to approve this operator? An admin account will be created for them.')) {
      return;
    }

    const operator = operators.find(op => op.id === operatorId);
    if (!operator) return;

    const updatedOperators = operators.map(op => {
      if (op.id === operatorId) {
        return { ...op, status: 'approved' as const };
      }
      return op;
    });
    setOperators(updatedOperators);

    // Create operator admin user account
    createOperatorUser(operator.id, operator.companyName, operator.email);
    
    // Trigger storage event to update login page
    window.dispatchEvent(new Event('storage'));
    
    alert(`Operator approved!\n\nAdmin account created:\nEmail: ${operator.email}\nPassword: (to be set by operator)\n\nThey can now login to the operator dashboard.`);
  };

  const handleRejectOperator = (operatorId: string) => {
    if (!confirm('Are you sure you want to reject this operator? This action cannot be undone.')) {
      return;
    }

    const updatedOperators = operators.map(op => {
      if (op.id === operatorId) {
        return { ...op, status: 'rejected' as const };
      }
      return op;
    });
    setOperators(updatedOperators);
  };

  const handleDeleteOperator = (operatorId: string) => {
    const operator = operators.find(op => op.id === operatorId);
    const operatorName = operator?.companyName || 'this operator';
    
    if (!confirm(`Are you sure you want to permanently delete ${operatorName}? This action cannot be undone and all associated data will be removed.`)) {
      return;
    }

    const updatedOperators = operators.filter(op => op.id !== operatorId);
    setOperators(updatedOperators);
  };

  const handleAddNewOperator = () => {
    if (!newOperatorForm.companyName || !newOperatorForm.email || !newOperatorForm.phone) {
      alert('Please fill in all fields');
      return;
    }

    // Check if operator with same email already exists
    if (operators.some(op => op.email.toLowerCase() === newOperatorForm.email.toLowerCase())) {
      alert('An operator with this email already exists');
      return;
    }

    const newId = `op${Date.now()}`;
    const newOperator: Operator = {
      id: newId,
      companyName: newOperatorForm.companyName,
      email: newOperatorForm.email,
      phone: newOperatorForm.phone,
      status: 'pending',
      registrationDate: new Date().toISOString().split('T')[0],
    };

    setOperators([...operators, newOperator]);
    setNewOperatorForm({ companyName: '', email: '', phone: '' });
    setShowAddOperatorModal(false);
    alert('New operator registration submitted successfully! It is now pending approval.');
  };

  const handleMarkCommissionPaid = (commissionId: string) => {
    alert(`Commission ${commissionId} marked as paid! (In a real app, this would update the database)`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-primary-600">e-Tix Admin Dashboard</h1>
            <Link href="/" className="text-primary-600 hover:text-primary-700">
              View Public Site
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm mb-1">Total Operators</p>
              <p className="text-3xl font-bold text-primary-600">{operators.length}</p>
              <p className="text-xs text-gray-500 mt-1">
                {approvedOperators.length} approved, {pendingOperators.length} pending
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm mb-1">Total Bookings</p>
              <p className="text-3xl font-bold text-blue-600">{totalBookings}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm mb-1">Platform Revenue</p>
              <p className="text-3xl font-bold text-green-600">ETB {totalRevenue}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm mb-1">Pending Commissions</p>
              <p className="text-3xl font-bold text-purple-600">ETB {totalCommission.toFixed(2)}</p>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-6 py-3 border-b-2 font-semibold ${
                  activeTab === 'overview'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-600 hover:text-primary-600'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('operators')}
                className={`px-6 py-3 border-b-2 font-semibold ${
                  activeTab === 'operators'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-600 hover:text-primary-600'
                }`}
              >
                Operator Management
                {pendingOperators.length > 0 && (
                  <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                    {pendingOperators.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('commissions')}
                className={`px-6 py-3 border-b-2 font-semibold ${
                  activeTab === 'commissions'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-600 hover:text-primary-600'
                }`}
              >
                Commissions & Finance
              </button>
            </nav>
          </div>
        </div>

        {/* Operators Tab */}
        {activeTab === 'operators' && (
          <div className="space-y-6">
            {/* Add New Operator Button */}
            <div className="bg-white rounded-lg shadow p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold">Operator Management</h2>
              <button
                onClick={() => setShowAddOperatorModal(true)}
                className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 font-semibold"
              >
                + Add New Operator
              </button>
            </div>

            {/* Pending Approvals */}
            {pendingOperators.length > 0 ? (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-2xl font-bold mb-4">
                  Pending Operator Approvals ({pendingOperators.length})
                </h2>
                <div className="space-y-4">
                  {pendingOperators.map(operator => (
                    <div key={operator.id} className="border border-yellow-200 bg-yellow-50 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-lg">{operator.companyName}</h3>
                            <span className="px-2 py-1 bg-yellow-200 text-yellow-800 rounded-full text-xs font-medium">
                              Pending
                            </span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                            <p className="text-gray-700">
                              <span className="font-medium">Email:</span> {operator.email}
                            </p>
                            <p className="text-gray-700">
                              <span className="font-medium">Phone:</span> {operator.phone}
                            </p>
                            <p className="text-gray-700">
                              <span className="font-medium">Registered:</span>{' '}
                              {new Date(operator.registrationDate).toLocaleDateString()}
                            </p>
                            <p className="text-gray-700">
                              <span className="font-medium">Operator ID:</span> {operator.id}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <button
                            onClick={() => handleApproveOperator(operator.id)}
                            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 font-semibold whitespace-nowrap"
                          >
                            ✓ Approve
                          </button>
                          <button
                            onClick={() => handleRejectOperator(operator.id)}
                            className="bg-yellow-600 text-white px-6 py-2 rounded-lg hover:bg-yellow-700 font-semibold whitespace-nowrap"
                          >
                            ✕ Reject
                          </button>
                          <button
                            onClick={() => handleDeleteOperator(operator.id)}
                            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 font-semibold whitespace-nowrap"
                            title="Delete operator permanently"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-center py-8 text-gray-500">
                  <p className="text-lg mb-2">No pending operator approvals</p>
                  <p className="text-sm">All operators have been processed</p>
                </div>
              </div>
            )}

            {/* Approved Operators */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold mb-4">Approved Operators ({approvedOperators.length})</h2>
              {approvedOperators.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4">Company Name</th>
                        <th className="text-left py-3 px-4">Email</th>
                        <th className="text-left py-3 px-4">Phone</th>
                        <th className="text-left py-3 px-4">Status</th>
                        <th className="text-left py-3 px-4">Registered</th>
                        <th className="text-left py-3 px-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {approvedOperators.map(operator => (
                        <tr key={operator.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 font-semibold">{operator.companyName}</td>
                          <td className="py-3 px-4">{operator.email}</td>
                          <td className="py-3 px-4">{operator.phone}</td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                              {operator.status}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {new Date(operator.registrationDate).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4">
                            <button
                              onClick={() => handleDeleteOperator(operator.id)}
                              className="text-red-600 hover:text-red-800 font-medium text-sm"
                              title="Delete operator permanently"
                            >
                              🗑️ Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">No approved operators yet</p>
              )}
            </div>

            {/* Rejected Operators */}
            {rejectedOperators.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-2xl font-bold mb-4">Rejected Operators ({rejectedOperators.length})</h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4">Company Name</th>
                        <th className="text-left py-3 px-4">Email</th>
                        <th className="text-left py-3 px-4">Phone</th>
                        <th className="text-left py-3 px-4">Status</th>
                        <th className="text-left py-3 px-4">Registered</th>
                        <th className="text-left py-3 px-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rejectedOperators.map(operator => (
                        <tr key={operator.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 font-semibold">{operator.companyName}</td>
                          <td className="py-3 px-4">{operator.email}</td>
                          <td className="py-3 px-4">{operator.phone}</td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                              {operator.status}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {new Date(operator.registrationDate).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4">
                            <button
                              onClick={() => handleDeleteOperator(operator.id)}
                              className="text-red-600 hover:text-red-800 font-medium text-sm"
                              title="Delete operator permanently"
                            >
                              🗑️ Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Commissions Tab */}
        {activeTab === 'commissions' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold mb-4">Commission & Finance Dashboard</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Date</th>
                    <th className="text-left py-3 px-4">Company</th>
                    <th className="text-left py-3 px-4">Ticket Price</th>
                    <th className="text-left py-3 px-4">Commission %</th>
                    <th className="text-left py-3 px-4">Commission Amount</th>
                    <th className="text-left py-3 px-4">Net to Operator</th>
                    <th className="text-left py-3 px-4">Status</th>
                    <th className="text-left py-3 px-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {commissions.map(commission => (
                    <tr key={commission.id} className="border-b">
                      <td className="py-3 px-4">{commission.date}</td>
                      <td className="py-3 px-4">{commission.operatorName}</td>
                      <td className="py-3 px-4">ETB {commission.ticketPrice}</td>
                      <td className="py-3 px-4">{commission.commissionRate}%</td>
                      <td className="py-3 px-4 font-semibold text-primary-600">
                        ETB {commission.commissionAmount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4">ETB {commission.netToOperator.toFixed(2)}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          commission.status === 'paid'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {commission.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {commission.status === 'pending' && (
                          <button
                            onClick={() => handleMarkCommissionPaid(commission.id)}
                            className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 text-sm"
                          >
                            Mark Paid
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Add New Operator Modal */}
      {showAddOperatorModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="border-b p-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold">Register New Operator</h2>
              <button
                onClick={() => {
                  setShowAddOperatorModal(false);
                  setNewOperatorForm({ companyName: '', email: '', phone: '' });
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company Name *
                </label>
                <input
                  type="text"
                  value={newOperatorForm.companyName}
                  onChange={e => setNewOperatorForm({ ...newOperatorForm, companyName: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="Enter company name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={newOperatorForm.email}
                  onChange={e => setNewOperatorForm({ ...newOperatorForm, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="company@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={newOperatorForm.phone}
                  onChange={e => setNewOperatorForm({ ...newOperatorForm, phone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="+251911234567"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => {
                    setShowAddOperatorModal(false);
                    setNewOperatorForm({ companyName: '', email: '', phone: '' });
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddNewOperator}
                  className="flex-1 bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700"
                >
                  Register Operator
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

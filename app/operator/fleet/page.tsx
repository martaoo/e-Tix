'use client';

import { useState } from 'react';
import { buses, operators } from '@/data/mockData';
import Link from 'next/link';

export default function FleetManagement() {
  const [selectedOperator, setSelectedOperator] = useState('op1');
  const [selectedBus, setSelectedBus] = useState<any>(null);
  const [seatPlan, setSeatPlan] = useState<any>(null);

  const operatorBuses = buses.filter(b => b.operatorId === selectedOperator);
  const currentOperator = operators.find(o => o.id === selectedOperator);

  const handleSelectBus = (bus: any) => {
    setSelectedBus(bus);
    setSeatPlan(bus.seatPlan || {
      totalSeats: bus.capacity,
      blockedSeats: [1],
      bookedSeats: [],
    });
  };

  const toggleSeatBlock = (seatNumber: number) => {
    if (!seatPlan) return;
    
    const isBlocked = seatPlan.blockedSeats.includes(seatNumber);
    const newBlockedSeats = isBlocked
      ? seatPlan.blockedSeats.filter((s: number) => s !== seatNumber)
      : [...seatPlan.blockedSeats, seatNumber].sort((a, b) => a - b);

    setSeatPlan({
      ...seatPlan,
      blockedSeats: newBlockedSeats,
    });
  };

  const saveSeatPlan = () => {
    if (!selectedBus || !seatPlan) return;
    alert('Seat plan saved! (In a real app, this would update the database)');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-primary-600">Fleet Management</h1>
            <Link href="/operator" className="text-primary-600 hover:text-primary-700">
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Company Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg shadow-lg p-6 mb-6 text-white">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm opacity-90 mb-1">Managing Fleet For</p>
              <h2 className="text-3xl font-bold">{currentOperator?.companyName || 'Select Company'}</h2>
              <div className="mt-2 flex gap-4 text-sm">
                <span>📧 {currentOperator?.email}</span>
                <span>📞 {currentOperator?.phone}</span>
                <span>🚌 {operatorBuses.length} bus{operatorBuses.length !== 1 ? 'es' : ''}</span>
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
                  setSelectedBus(null);
                  setSeatPlan(null);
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Bus List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-2">
                {currentOperator?.companyName} Fleet
              </h2>
              <p className="text-sm text-gray-600 mb-4">
                {operatorBuses.length} bus{operatorBuses.length !== 1 ? 'es' : ''} in fleet
              </p>
              <div className="space-y-3">
                {operatorBuses.map(bus => (
                  <div
                    key={bus.id}
                    onClick={() => handleSelectBus(bus)}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedBus?.id === bus.id
                        ? 'border-primary-600 bg-primary-50'
                        : 'border-gray-200 hover:border-primary-300'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold">{bus.busName}</h3>
                        <p className="text-sm text-gray-600">Plate: {bus.plateNumber}</p>
                        <p className="text-sm text-gray-600">Capacity: {bus.capacity} seats</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        bus.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {bus.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Seat Plan */}
          <div className="lg:col-span-2">
            {selectedBus ? (
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-xl font-bold">{selectedBus.busName}</h2>
                    <p className="text-gray-600">Seat Capacity: {selectedBus.capacity}</p>
                  </div>
                  <button
                    onClick={saveSeatPlan}
                    className="bg-primary-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-primary-700"
                  >
                    Save Seat Plan
                  </button>
                </div>

                {seatPlan && (
                  <div>
                    <p className="text-sm text-gray-600 mb-4">
                      Click on seats to block/unblock them. Driver seat (1) is always blocked.
                    </p>
                    <div className="grid grid-cols-4 gap-3">
                      {Array.from({ length: seatPlan.totalSeats }, (_, i) => i + 1).map(seatNum => {
                        const isBlocked = seatPlan.blockedSeats.includes(seatNum);
                        const isBooked = seatPlan.bookedSeats.includes(seatNum);
                        const isDriver = seatNum === 1;

                        return (
                          <button
                            key={seatNum}
                            onClick={() => !isDriver && !isBooked && toggleSeatBlock(seatNum)}
                            disabled={isDriver || isBooked}
                            className={`p-4 rounded-lg font-semibold transition-all ${
                              isDriver
                                ? 'bg-gray-400 text-white cursor-not-allowed'
                                : isBlocked
                                ? 'bg-red-200 text-red-800 hover:bg-red-300'
                                : isBooked
                                ? 'bg-yellow-200 text-yellow-800 cursor-not-allowed'
                                : 'bg-green-100 text-green-800 hover:bg-green-200'
                            }`}
                          >
                            {seatNum}
                            {isDriver && <div className="text-xs mt-1">Driver</div>}
                            {isBlocked && <div className="text-xs mt-1">Blocked</div>}
                            {isBooked && <div className="text-xs mt-1">Booked</div>}
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-6 flex gap-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-green-100 rounded"></div>
                        <span className="text-sm">Available</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-red-200 rounded"></div>
                        <span className="text-sm">Blocked</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-yellow-200 rounded"></div>
                        <span className="text-sm">Booked</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-gray-400 rounded"></div>
                        <span className="text-sm">Driver Seat</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <p className="text-gray-600">Select a bus to manage its seat plan</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}


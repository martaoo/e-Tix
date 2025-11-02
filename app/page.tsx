'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import BusResultsModal from '@/components/BusResultsModal';
import { routes, schedules, buses } from '@/data/mockData';

export default function Home() {
  const router = useRouter();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [availableBuses, setAvailableBuses] = useState<any[]>([]);

  const uniqueFromLocations = Array.from(new Set(routes.map(r => r.from)));
  const uniqueToLocations = Array.from(new Set(routes.map(r => r.to)));

  const handleSearch = () => {
    if (!from || !to || !travelDate) {
      alert('Please fill in all fields');
      return;
    }

    // Find matching route
    const matchingRoute = routes.find(r => r.from === from && r.to === to);
    if (!matchingRoute) {
      alert('No route found for this destination');
      return;
    }

    // Find schedules for this route and date
    const matchingSchedules = schedules.filter(
      sch => sch.routeId === matchingRoute.id && sch.date === travelDate
    );

    // Combine with bus details
    const busesWithDetails = matchingSchedules.map(sch => {
      const bus = buses.find(b => b.id === sch.busId);
      return {
        ...sch,
        busName: bus?.busName || 'Unknown',
        operatorName: bus?.operatorName || 'Unknown',
        features: bus?.features || [],
      };
    });

    setAvailableBuses(busesWithDetails);
    setShowResults(true);
  };

  const handleSelectBus = (scheduleId: string) => {
    router.push(`/booking?scheduleId=${scheduleId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-primary-600">e-Tix</h1>
              <p className="text-gray-600">Book Your Bus Ticket Online</p>
            </div>
            <div className="flex gap-4">
              <Link
                href="/login"
                className="px-4 py-2 text-primary-600 hover:text-primary-700 font-medium border border-primary-300 rounded-lg hover:bg-primary-50"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-bold text-gray-900 mb-4">
              Find Your Perfect Journey
            </h2>
            <p className="text-xl text-gray-600">
              Search and book bus tickets in minutes
            </p>
          </div>

          {/* Search Box */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* From */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  From
                </label>
                <select
                  value={from}
                  onChange={e => setFrom(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">Select origin</option>
                  {uniqueFromLocations.map(location => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </div>

              {/* To */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  To
                </label>
                <select
                  value={to}
                  onChange={e => setTo(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">Select destination</option>
                  {uniqueToLocations.map(location => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </div>

              {/* Travel Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Travel Date
                </label>
                <input
                  type="date"
                  value={travelDate}
                  onChange={e => setTravelDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>

            <button
              onClick={handleSearch}
              className="w-full mt-6 bg-primary-600 text-white py-4 rounded-lg font-semibold text-lg hover:bg-primary-700 transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Search Bus
            </button>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="text-4xl mb-4">🚌</div>
              <h3 className="font-semibold text-lg mb-2">Easy Booking</h3>
              <p className="text-gray-600">Book your ticket in just a few clicks</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="text-4xl mb-4">📱</div>
              <h3 className="font-semibold text-lg mb-2">E-Ticket</h3>
              <p className="text-gray-600">Get instant digital tickets with QR codes</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="text-4xl mb-4">💳</div>
              <h3 className="font-semibold text-lg mb-2">Secure Payment</h3>
              <p className="text-gray-600">Multiple payment options available</p>
            </div>
          </div>
        </div>
      </main>

      {/* Bus Results Modal */}
      {showResults && (
        <BusResultsModal
          buses={availableBuses}
          onSelectBus={handleSelectBus}
          onClose={() => setShowResults(false)}
        />
      )}

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-16 py-8">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; 2024 e-Tix. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}


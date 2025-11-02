'use client';

import { useState } from 'react';
import { tickets, bookings, schedules, buses, routes } from '@/data/mockData';
import Link from 'next/link';

export default function VerifyTicket() {
  const [ticketNumber, setTicketNumber] = useState('');
  const [verifiedTicket, setVerifiedTicket] = useState<any>(null);
  const [error, setError] = useState('');

  const handleVerify = () => {
    setError('');
    setVerifiedTicket(null);

    if (!ticketNumber.trim()) {
      setError('Please enter a ticket number');
      return;
    }

    const ticket = tickets.find(t => 
      t.ticketNumber.toLowerCase() === ticketNumber.toLowerCase().trim()
    );

    if (!ticket) {
      setError('Ticket not found');
      return;
    }

    const booking = bookings.find(b => b.id === ticket.bookingId);
    const schedule = booking ? schedules.find(s => s.id === booking.scheduleId) : null;
    const bus = schedule ? buses.find(b => b.id === schedule.busId) : null;
    const route = schedule ? routes.find(r => r.id === schedule.routeId) : null;

    setVerifiedTicket({
      ...ticket,
      booking,
      schedule,
      bus,
      route,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-primary-600">e-Tix Operator</h1>
            <Link href="/operator" className="text-primary-600 hover:text-primary-700">
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold mb-6">Verify Ticket</h2>

            {/* Search Input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter Ticket Number or Scan QR Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={ticketNumber}
                  onChange={e => setTicketNumber(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && handleVerify()}
                  placeholder="ETX001234"
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
                <button
                  onClick={handleVerify}
                  className="bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-700"
                >
                  Verify
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-red-800">{error}</p>
              </div>
            )}

            {/* Verified Ticket Details */}
            {verifiedTicket && (
              <div className="border-t pt-6">
                <div className={`p-6 rounded-lg mb-6 ${
                  verifiedTicket.status === 'confirmed'
                    ? 'bg-green-50 border border-green-200'
                    : 'bg-red-50 border border-red-200'
                }`}>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-4xl">
                      {verifiedTicket.status === 'confirmed' ? '✅' : '❌'}
                    </span>
                    <div>
                      <h3 className="text-xl font-bold">
                        {verifiedTicket.status === 'confirmed' ? 'Ticket Valid' : 'Ticket Invalid'}
                      </h3>
                      <p className="text-gray-600">Ticket Number: {verifiedTicket.ticketNumber}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Passenger Name</p>
                    <p className="font-semibold text-lg">{verifiedTicket.passengerName}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Route</p>
                      <p className="font-semibold">
                        {verifiedTicket.route?.from} → {verifiedTicket.route?.to}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Date & Time</p>
                      <p className="font-semibold">
                        {new Date(verifiedTicket.date).toLocaleDateString()} at {verifiedTicket.time}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Bus</p>
                      <p className="font-semibold">{verifiedTicket.busName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Seat Number</p>
                      <p className="font-semibold">{verifiedTicket.seatNumber}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 mb-1">Payment Status</p>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                      verifiedTicket.booking?.status === 'paid'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {verifiedTicket.booking?.status || 'Unknown'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}


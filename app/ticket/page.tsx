'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import QRCode from 'react-qr-code';

export default function TicketPage() {
  const router = useRouter();
  const [ticketData, setTicketData] = useState<any>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem('ticketData');
    if (!stored) {
      router.push('/');
      return;
    }
    setTicketData(JSON.parse(stored));
  }, [router]);

  const handleDownload = () => {
    // Create a printable version
    window.print();
  };

  if (!ticketData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600">Loading ticket...</p>
        </div>
      </div>
    );
  }

  const qrValue = ticketData.ticketNumber || 'ETX123456';

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          {/* Success Message */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6 text-center">
            <div className="text-5xl mb-4">✅</div>
            <h2 className="text-2xl font-bold text-green-800 mb-2">
              Ticket Confirmed!
            </h2>
            <p className="text-green-700">
              Your e-ticket has been sent to {ticketData.email}
            </p>
          </div>

          {/* Ticket Card */}
          <div className="bg-white rounded-lg shadow-xl p-8 mb-6">
            {/* Header */}
            <div className="text-center mb-6 border-b pb-4">
              <h1 className="text-3xl font-bold text-primary-600 mb-2">e-Tix</h1>
              <p className="text-gray-600">Electronic Ticket</p>
            </div>

            {/* Ticket Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <p className="text-sm text-gray-600 mb-1">Ticket Number</p>
                <p className="font-bold text-xl">{qrValue}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Status</p>
                <span className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full font-semibold">
                  Confirmed
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Passenger</p>
                <p className="font-semibold">{ticketData.fullName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Phone</p>
                <p className="font-semibold">{ticketData.phoneNumber}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Route</p>
                <p className="font-semibold">
                  {ticketData.route.from} → {ticketData.route.to}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Date & Time</p>
                <p className="font-semibold">
                  {new Date(ticketData.schedule.date).toLocaleDateString()} at {ticketData.schedule.departureTime}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Bus</p>
                <p className="font-semibold">{ticketData.bus.busName}</p>
                <p className="text-sm text-gray-600">{ticketData.bus.operatorName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Amount Paid</p>
                <p className="font-semibold text-primary-600">ETB {ticketData.schedule.price}</p>
              </div>
            </div>

            {/* QR Code */}
            <div className="border-t border-b py-6 my-6">
              <div className="flex flex-col items-center">
                <p className="text-sm text-gray-600 mb-4">Scan QR Code at boarding</p>
                <div className="bg-white p-4 rounded-lg border-2 border-gray-200">
                  <QRCode
                    value={qrValue}
                    size={200}
                    level="H"
                    style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-4 font-mono">{qrValue}</p>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center text-sm text-gray-600">
              <p>Please arrive at the bus station 30 minutes before departure</p>
              <p className="mt-2">Keep this ticket safe. Show QR code at boarding.</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <button
              onClick={() => router.push('/')}
              className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400"
            >
              Book Another Ticket
            </button>
            <button
              onClick={handleDownload}
              className="flex-1 bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700"
            >
              Download / Print Ticket
            </button>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body {
            background: white;
          }
          .container {
            max-width: 100%;
          }
          button {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}


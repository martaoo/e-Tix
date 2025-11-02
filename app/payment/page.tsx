'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const paymentMethods = [
  { id: 'telebirr', name: 'Telebirr', icon: '📱', code: '*809#' },
  { id: 'cbebirr', name: 'CBE Birr', icon: '🏦', code: '*847#' },
  { id: 'mpesa', name: 'M-Pesa', icon: '💳', code: '*806#' },
  { id: 'other', name: 'Other Banks', icon: '🏛️', code: 'Bank Transfer' },
];

export default function PaymentPage() {
  const router = useRouter();
  const [bookingData, setBookingData] = useState<any>(null);
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [paymentCode, setPaymentCode] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem('bookingData');
    if (!stored) {
      router.push('/');
      return;
    }
    setBookingData(JSON.parse(stored));
  }, [router]);

  const handlePayment = () => {
    if (!selectedMethod) {
      alert('Please select a payment method');
      return;
    }

    const method = paymentMethods.find(m => m.id === selectedMethod);
    setPaymentCode(method?.code || '');
    setIsProcessing(true);

    // Simulate payment processing
    setTimeout(() => {
      // Generate ticket
      const ticketNumber = 'ETX' + Math.random().toString(36).substr(2, 9).toUpperCase();
      const ticketData = {
        ...bookingData,
        paymentMethod: selectedMethod,
        paymentCode: method?.code,
        ticketNumber,
        status: 'paid',
      };
      sessionStorage.setItem('ticketData', JSON.stringify(ticketData));
      router.push('/ticket');
    }, 2000);
  };

  if (!bookingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100">
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-3xl font-bold text-primary-600">e-Tix</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Booking Summary */}
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-2xl font-bold mb-4">Booking Summary</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-600">Passenger</p>
                <p className="font-semibold">{bookingData.fullName}</p>
              </div>
              <div>
                <p className="text-gray-600">Route</p>
                <p className="font-semibold">{bookingData.route.from} → {bookingData.route.to}</p>
              </div>
              <div>
                <p className="text-gray-600">Date & Time</p>
                <p className="font-semibold">
                  {new Date(bookingData.schedule.date).toLocaleDateString()} at {bookingData.schedule.departureTime}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Total Amount</p>
                <p className="font-semibold text-primary-600 text-xl">ETB {bookingData.schedule.price}</p>
              </div>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-2xl font-bold mb-6">Select Payment Method</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {paymentMethods.map(method => (
                <button
                  key={method.id}
                  onClick={() => setSelectedMethod(method.id)}
                  className={`p-6 border-2 rounded-lg text-left transition-all ${
                    selectedMethod === method.id
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-300 hover:border-primary-300'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-4xl">{method.icon}</span>
                    <div>
                      <h3 className="font-semibold text-lg">{method.name}</h3>
                      <p className="text-sm text-gray-600">{method.code}</p>
                    </div>
                    {selectedMethod === method.id && (
                      <span className="ml-auto text-primary-600 text-2xl">✓</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Payment Instructions */}
          {selectedMethod && !isProcessing && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-lg mb-2">Payment Instructions</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                <li>Dial {paymentMethods.find(m => m.id === selectedMethod)?.code} on your phone</li>
                <li>Follow the prompts to complete the payment</li>
                <li>Enter the amount: ETB {bookingData.schedule.price}</li>
                <li>Confirm your payment</li>
                <li>Click "Complete Payment" below after you've paid</li>
              </ol>
            </div>
          )}

          {/* Processing State */}
          {isProcessing && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <p className="text-lg font-semibold">Processing your payment...</p>
              <p className="text-gray-600">Please wait...</p>
            </div>
          )}

          {/* Action Buttons */}
          {!isProcessing && (
            <div className="flex gap-4">
              <button
                onClick={() => router.back()}
                className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400"
              >
                Back
              </button>
              <button
                onClick={handlePayment}
                disabled={!selectedMethod}
                className="flex-1 bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Complete Payment
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}


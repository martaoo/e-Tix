'use client';

interface BusResult {
  id: string;
  busName: string;
  operatorName: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  availableSeats: number;
  features: string[];
}

interface BusResultsModalProps {
  buses: BusResult[];
  onSelectBus: (scheduleId: string) => void;
  onClose: () => void;
}

export default function BusResultsModal({
  buses,
  onSelectBus,
  onClose,
}: BusResultsModalProps) {
  if (buses.length === 0) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
          <h2 className="text-2xl font-bold mb-4">No Buses Found</h2>
          <p className="text-gray-600 mb-6">
            Sorry, there are no buses available for your selected route and date.
          </p>
          <button
            onClick={onClose}
            className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">
            Available Buses ({buses.length})
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-4">
          {buses.map(bus => (
            <div
              key={bus.id}
              className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-3">
                    <h3 className="text-xl font-bold text-gray-900">{bus.busName}</h3>
                    <span className="text-sm text-gray-600">{bus.operatorName}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-3">
                    <div>
                      <p className="text-sm text-gray-600">Departure</p>
                      <p className="font-semibold text-lg">{bus.departureTime}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Arrival</p>
                      <p className="font-semibold text-lg">{bus.arrivalTime}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {bus.features.map((feature, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded-full"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600">
                      Seats Left: <span className="font-semibold">{bus.availableSeats}</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-4">
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary-600">
                      ETB {bus.price}
                    </p>
                    <p className="text-sm text-gray-600">per person</p>
                  </div>
                  <button
                    onClick={() => onSelectBus(bus.id)}
                    className="bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors whitespace-nowrap"
                  >
                    Select & Continue
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="sticky bottom-0 bg-gray-50 border-t p-4">
          <button
            onClick={onClose}
            className="w-full bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}


import { Route, Bus, Schedule, Booking, Ticket, Operator, Commission } from '@/types';

export const routes: Route[] = [
  { id: '1', from: 'Addis Ababa', to: 'Dire Dawa' },
  { id: '2', from: 'Addis Ababa', to: 'Hawassa' },
  { id: '3', from: 'Addis Ababa', to: 'Bahir Dar' },
  { id: '4', from: 'Addis Ababa', to: 'Mekelle' },
  { id: '5', from: 'Dire Dawa', to: 'Addis Ababa' },
  { id: '6', from: 'Hawassa', to: 'Addis Ababa' },
  { id: '7', from: 'Bahir Dar', to: 'Addis Ababa' },
  { id: '8', from: 'Mekelle', to: 'Addis Ababa' },
  { id: '9', from: 'Addis Ababa', to: 'Jimma' },
  { id: '10', from: 'Jimma', to: 'Addis Ababa' },
  { id: '11', from: 'Addis Ababa', to: 'Gondar' },
  { id: '12', from: 'Gondar', to: 'Addis Ababa' },
];

export const operators: Operator[] = [
  {
    id: 'op1',
    companyName: 'Selam Bus Lines',
    email: 'info@selambus.com',
    phone: '+251911123456',
    status: 'approved',
    registrationDate: '2024-01-15',
  },
  {
    id: 'op2',
    companyName: 'Sky Bus Transport',
    email: 'contact@skybus.com',
    phone: '+251922234567',
    status: 'approved',
    registrationDate: '2024-02-20',
  },
  {
    id: 'op3',
    companyName: 'Green Valley Transport',
    email: 'info@greenvalley.com',
    phone: '+251933345678',
    status: 'pending',
    registrationDate: '2024-10-25',
  },
];

export const buses: Bus[] = [
  {
    id: 'bus1',
    operatorId: 'op1',
    operatorName: 'Selam Bus Lines',
    busName: 'Selam Express',
    plateNumber: '3-12345',
    capacity: 45,
    type: 'Luxury',
    features: ['WiFi', 'AC', 'Reclining Seats', 'TV'],
    status: 'active',
    seatPlan: {
      totalSeats: 45,
      blockedSeats: [1], // Driver seat
      bookedSeats: [],
    },
  },
  {
    id: 'bus2',
    operatorId: 'op1',
    operatorName: 'Selam Bus Lines',
    busName: 'Selam Classic',
    plateNumber: '3-12346',
    capacity: 52,
    type: 'Standard',
    features: ['AC', 'Reclining Seats'],
    status: 'active',
    seatPlan: {
      totalSeats: 52,
      blockedSeats: [1],
      bookedSeats: [],
    },
  },
  {
    id: 'bus3',
    operatorId: 'op2',
    operatorName: 'Sky Bus Transport',
    busName: 'Sky Deluxe',
    plateNumber: '3-22345',
    capacity: 40,
    type: 'Luxury',
    features: ['WiFi', 'AC', 'Reclining Seats', 'TV', 'USB Charging'],
    status: 'active',
    seatPlan: {
      totalSeats: 40,
      blockedSeats: [1],
      bookedSeats: [],
    },
  },
  {
    id: 'bus4',
    operatorId: 'op2',
    operatorName: 'Sky Bus Transport',
    busName: 'Sky Premier',
    plateNumber: '3-22346',
    capacity: 38,
    type: 'Luxury',
    features: ['WiFi', 'AC', 'Reclining Seats', 'TV', 'USB Charging', 'Entertainment System'],
    status: 'active',
    seatPlan: {
      totalSeats: 38,
      blockedSeats: [1],
      bookedSeats: [],
    },
  },
  {
    id: 'bus5',
    operatorId: 'op1',
    operatorName: 'Selam Bus Lines',
    busName: 'Selam Premium',
    plateNumber: '3-12347',
    capacity: 44,
    type: 'Luxury',
    features: ['WiFi', 'AC', 'Reclining Seats', 'TV', 'USB Charging'],
    status: 'active',
    seatPlan: {
      totalSeats: 44,
      blockedSeats: [1],
      bookedSeats: [],
    },
  },
];

// Helper function to generate schedules for multiple dates
function generateSchedules(): Schedule[] {
  const schedulesList: Schedule[] = [];
  let scheduleIdCounter = 1;

  // Generate schedules for today and next 7 days
  for (let dayOffset = 0; dayOffset < 8; dayOffset++) {
    const date = new Date();
    date.setDate(date.getDate() + dayOffset);
    const dateStr = date.toISOString().split('T')[0];

    // Route 1: Addis Ababa → Dire Dawa
    schedulesList.push({
      id: `sch${scheduleIdCounter++}`,
      busId: 'bus1',
      routeId: '1',
      departureTime: '06:00',
      arrivalTime: '12:00',
      price: 450,
      date: dateStr,
      availableSeats: 45,
      status: 'scheduled',
    });
    schedulesList.push({
      id: `sch${scheduleIdCounter++}`,
      busId: 'bus1',
      routeId: '1',
      departureTime: '14:00',
      arrivalTime: '20:00',
      price: 450,
      date: dateStr,
      availableSeats: 42,
      status: 'scheduled',
    });
    schedulesList.push({
      id: `sch${scheduleIdCounter++}`,
      busId: 'bus5',
      routeId: '1',
      departureTime: '18:00',
      arrivalTime: '00:00',
      price: 480,
      date: dateStr,
      availableSeats: 44,
      status: 'scheduled',
    });

    // Route 2: Addis Ababa → Hawassa
    schedulesList.push({
      id: `sch${scheduleIdCounter++}`,
      busId: 'bus3',
      routeId: '2',
      departureTime: '07:30',
      arrivalTime: '13:30',
      price: 380,
      date: dateStr,
      availableSeats: 40,
      status: 'scheduled',
    });
    schedulesList.push({
      id: `sch${scheduleIdCounter++}`,
      busId: 'bus4',
      routeId: '2',
      departureTime: '15:00',
      arrivalTime: '21:00',
      price: 420,
      date: dateStr,
      availableSeats: 38,
      status: 'scheduled',
    });

    // Route 3: Addis Ababa → Bahir Dar
    schedulesList.push({
      id: `sch${scheduleIdCounter++}`,
      busId: 'bus2',
      routeId: '3',
      departureTime: '08:00',
      arrivalTime: '15:00',
      price: 420,
      date: dateStr,
      availableSeats: 48,
      status: 'scheduled',
    });
    schedulesList.push({
      id: `sch${scheduleIdCounter++}`,
      busId: 'bus5',
      routeId: '3',
      departureTime: '16:00',
      arrivalTime: '23:00',
      price: 450,
      date: dateStr,
      availableSeats: 44,
      status: 'scheduled',
    });

    // Route 4: Addis Ababa → Mekelle
    schedulesList.push({
      id: `sch${scheduleIdCounter++}`,
      busId: 'bus1',
      routeId: '4',
      departureTime: '05:30',
      arrivalTime: '18:00',
      price: 550,
      date: dateStr,
      availableSeats: 43,
      status: 'scheduled',
    });

    // Route 5: Dire Dawa → Addis Ababa
    schedulesList.push({
      id: `sch${scheduleIdCounter++}`,
      busId: 'bus3',
      routeId: '5',
      departureTime: '06:00',
      arrivalTime: '12:00',
      price: 450,
      date: dateStr,
      availableSeats: 38,
      status: 'scheduled',
    });
    schedulesList.push({
      id: `sch${scheduleIdCounter++}`,
      busId: 'bus1',
      routeId: '5',
      departureTime: '13:00',
      arrivalTime: '19:00',
      price: 450,
      date: dateStr,
      availableSeats: 41,
      status: 'scheduled',
    });

    // Route 6: Hawassa → Addis Ababa
    schedulesList.push({
      id: `sch${scheduleIdCounter++}`,
      busId: 'bus4',
      routeId: '6',
      departureTime: '08:00',
      arrivalTime: '14:00',
      price: 380,
      date: dateStr,
      availableSeats: 36,
      status: 'scheduled',
    });

    // Route 7: Bahir Dar → Addis Ababa
    schedulesList.push({
      id: `sch${scheduleIdCounter++}`,
      busId: 'bus2',
      routeId: '7',
      departureTime: '07:00',
      arrivalTime: '14:00',
      price: 420,
      date: dateStr,
      availableSeats: 50,
      status: 'scheduled',
    });

    // Route 8: Mekelle → Addis Ababa
    schedulesList.push({
      id: `sch${scheduleIdCounter++}`,
      busId: 'bus5',
      routeId: '8',
      departureTime: '06:00',
      arrivalTime: '18:30',
      price: 550,
      date: dateStr,
      availableSeats: 42,
      status: 'scheduled',
    });

    // Route 9: Addis Ababa → Jimma
    schedulesList.push({
      id: `sch${scheduleIdCounter++}`,
      busId: 'bus2',
      routeId: '9',
      departureTime: '09:00',
      arrivalTime: '15:30',
      price: 350,
      date: dateStr,
      availableSeats: 49,
      status: 'scheduled',
    });

    // Route 10: Jimma → Addis Ababa
    schedulesList.push({
      id: `sch${scheduleIdCounter++}`,
      busId: 'bus3',
      routeId: '10',
      departureTime: '07:00',
      arrivalTime: '13:30',
      price: 350,
      date: dateStr,
      availableSeats: 39,
      status: 'scheduled',
    });

    // Route 11: Addis Ababa → Gondar
    schedulesList.push({
      id: `sch${scheduleIdCounter++}`,
      busId: 'bus4',
      routeId: '11',
      departureTime: '06:30',
      arrivalTime: '15:00',
      price: 480,
      date: dateStr,
      availableSeats: 37,
      status: 'scheduled',
    });

    // Route 12: Gondar → Addis Ababa
    schedulesList.push({
      id: `sch${scheduleIdCounter++}`,
      busId: 'bus1',
      routeId: '12',
      departureTime: '08:00',
      arrivalTime: '16:30',
      price: 480,
      date: dateStr,
      availableSeats: 40,
      status: 'scheduled',
    });
  }

  return schedulesList;
}

export const schedules: Schedule[] = generateSchedules();

export const bookings: Booking[] = [
  {
    id: 'book1',
    scheduleId: 'sch2',
    passengerName: 'John Doe',
    passengerEmail: 'john@example.com',
    passengerPhone: '+251911000000',
    seatNumber: 5,
    price: 450,
    status: 'paid',
    paymentMethod: 'Telebirr',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'book2',
    scheduleId: 'sch2',
    passengerName: 'Jane Smith',
    passengerEmail: 'jane@example.com',
    passengerPhone: '+251922000000',
    seatNumber: 12,
    price: 450,
    status: 'paid',
    paymentMethod: 'CBE Birr',
    createdAt: new Date().toISOString(),
  },
];

export const tickets: Ticket[] = [
  {
    id: 'ticket1',
    bookingId: 'book1',
    ticketNumber: 'ETX001234',
    qrCode: 'ETX001234',
    passengerName: 'John Doe',
    route: 'Addis Ababa → Dire Dawa',
    date: new Date().toISOString().split('T')[0],
    time: '14:00',
    busName: 'Selam Express',
    seatNumber: 5,
    status: 'confirmed',
  },
  {
    id: 'ticket2',
    bookingId: 'book2',
    ticketNumber: 'ETX001235',
    qrCode: 'ETX001235',
    passengerName: 'Jane Smith',
    route: 'Addis Ababa → Dire Dawa',
    date: new Date().toISOString().split('T')[0],
    time: '14:00',
    busName: 'Selam Express',
    seatNumber: 12,
    status: 'confirmed',
  },
];

export const commissions: Commission[] = [
  {
    id: 'comm1',
    operatorId: 'op1',
    operatorName: 'Selam Bus Lines',
    ticketId: 'ticket1',
    ticketPrice: 450,
    commissionRate: 5,
    commissionAmount: 22.5,
    netToOperator: 427.5,
    status: 'pending',
    date: new Date().toISOString().split('T')[0],
  },
  {
    id: 'comm2',
    operatorId: 'op1',
    operatorName: 'Selam Bus Lines',
    ticketId: 'ticket2',
    ticketPrice: 450,
    commissionRate: 5,
    commissionAmount: 22.5,
    netToOperator: 427.5,
    status: 'pending',
    date: new Date().toISOString().split('T')[0],
  },
];


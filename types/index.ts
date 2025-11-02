export interface Route {
  id: string;
  from: string;
  to: string;
}

export interface Bus {
  id: string;
  operatorId: string;
  operatorName: string;
  busName: string;
  plateNumber: string;
  capacity: number;
  type: string;
  features: string[];
  status: 'active' | 'maintenance';
  seatPlan?: SeatPlan;
}

export interface SeatPlan {
  totalSeats: number;
  blockedSeats: number[];
  bookedSeats: number[];
}

export interface Schedule {
  id: string;
  busId: string;
  routeId: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  date: string;
  availableSeats: number;
  status: 'scheduled' | 'completed' | 'cancelled';
}

export interface Booking {
  id: string;
  scheduleId: string;
  passengerName: string;
  passengerEmail: string;
  passengerPhone: string;
  seatNumber: number;
  price: number;
  status: 'pending' | 'paid' | 'cancelled';
  paymentMethod?: string;
  paymentCode?: string;
  createdAt: string;
}

export interface Ticket {
  id: string;
  bookingId: string;
  ticketNumber: string;
  qrCode: string;
  passengerName: string;
  route: string;
  date: string;
  time: string;
  busName: string;
  seatNumber: number;
  status: 'confirmed' | 'cancelled';
}

export interface Operator {
  id: string;
  companyName: string;
  email: string;
  phone: string;
  status: 'pending' | 'approved' | 'rejected';
  registrationDate: string;
}

export interface Commission {
  id: string;
  operatorId: string;
  operatorName: string;
  ticketId: string;
  ticketPrice: number;
  commissionRate: number;
  commissionAmount: number;
  netToOperator: number;
  status: 'pending' | 'paid';
  date: string;
}


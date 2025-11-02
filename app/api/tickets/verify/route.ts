import { NextResponse } from 'next/server';
import { tickets, bookings } from '@/data/mockData';

export async function POST(request: Request) {
  const { ticketNumber } = await request.json();

  const ticket = tickets.find(t => t.ticketNumber === ticketNumber);
  
  if (!ticket) {
    return NextResponse.json(
      { error: 'Ticket not found' },
      { status: 404 }
    );
  }

  const booking = bookings.find(b => b.id === ticket.bookingId);

  return NextResponse.json({
    ticket: {
      ...ticket,
      booking: booking || null,
    },
    status: ticket.status === 'confirmed' ? 'valid' : 'invalid',
  });
}


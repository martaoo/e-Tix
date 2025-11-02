import { NextResponse } from 'next/server';
import { bookings, schedules, buses, routes } from '@/data/mockData';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const operatorId = searchParams.get('operatorId');

  let filteredBookings = bookings;

  if (operatorId) {
    // Filter bookings by operator's buses
    const operatorBuses = buses.filter(b => b.operatorId === operatorId);
    const operatorBusIds = operatorBuses.map(b => b.id);
    const operatorSchedules = schedules.filter(s => operatorBusIds.includes(s.busId));
    const operatorScheduleIds = operatorSchedules.map(s => s.id);
    filteredBookings = bookings.filter(b => operatorScheduleIds.includes(b.scheduleId));
  }

  // Enrich with schedule, bus, and route details
  const enrichedBookings = filteredBookings.map(booking => {
    const schedule = schedules.find(s => s.id === booking.scheduleId);
    const bus = schedule ? buses.find(b => b.id === schedule.busId) : null;
    const route = schedule ? routes.find(r => r.id === schedule.routeId) : null;

    return {
      ...booking,
      schedule: schedule || null,
      bus: bus || null,
      route: route || null,
    };
  });

  return NextResponse.json(enrichedBookings);
}

export async function POST(request: Request) {
  const body = await request.json();
  // In a real app, you'd save to database
  // For now, just return success
  return NextResponse.json({ success: true, booking: body });
}


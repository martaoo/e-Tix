import { NextResponse } from 'next/server';
import { schedules, buses, routes } from '@/data/mockData';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const routeId = searchParams.get('routeId');
  const date = searchParams.get('date');

  let filteredSchedules = schedules;

  if (routeId) {
    filteredSchedules = filteredSchedules.filter(s => s.routeId === routeId);
  }

  if (date) {
    filteredSchedules = filteredSchedules.filter(s => s.date === date);
  }

  // Enrich with bus and route details
  const enrichedSchedules = filteredSchedules.map(sch => {
    const bus = buses.find(b => b.id === sch.busId);
    const route = routes.find(r => r.id === sch.routeId);
    return {
      ...sch,
      bus: bus || null,
      route: route || null,
    };
  });

  return NextResponse.json(enrichedSchedules);
}


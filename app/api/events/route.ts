import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const start = url.searchParams.get('start');
    const end = url.searchParams.get('end');

    if (!start || !end) {
      return NextResponse.json({ error: 'start and end query params required' }, { status: 400 });
    }

    const startDate = new Date(start);
    const endDate = new Date(end);

    const events = await prisma.event.findMany({
      where: {
        AND: [
          { start: { lte: endDate } },
          { end: { gte: startDate } },
        ],
      },
      orderBy: { start: 'asc' },
    });

    return NextResponse.json(events);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, start, end, allDay, description, color, recurrenceRule, reminderMinutesBefore } = body;

    if (!title || !start || !end) {
      return NextResponse.json({ error: 'title, start and end required' }, { status: 400});
    }

    const created = await prisma.event.create({
      data: {
        title,
        start: new Date(start),
        end: new Date(end),
        allDay: !!allDay,
        description,
        color,
        recurrenceRule,
        reminderMinutesBefore: reminderMinutesBefore ? Number(reminderMinutesBefore) : null,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'server error' }, { status: 500 });
  }
}

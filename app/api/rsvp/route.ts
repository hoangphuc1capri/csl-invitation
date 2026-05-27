// app/api/rsvp/route.ts
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Guest from '@/models/Guest';

export async function POST(request: Request) {
  try {
    await connectDB();
    const body = await request.json();
    const { code, rsvp, guestsCount, note } = body;

    if (!code || !rsvp) {
      return NextResponse.json(
        { success: false, error: 'Thiếu thông tin bắt buộc' },
        { status: 400 }
      );
    }

    if (!['pending', 'confirmed', 'declined'].includes(rsvp)) {
      return NextResponse.json(
        { success: false, error: 'Trạng thái RSVP không hợp lệ' },
        { status: 400 }
      );
    }

    const updateData: any = {
      rsvp,
      updatedAt: new Date()
    };

    if (rsvp === 'confirmed') {
      updateData.guestsCount = Math.min(Math.max(Number(guestsCount) || 1, 1), 10);
    } else {
      updateData.guestsCount = 0;
    }

    if (note !== undefined) {
      updateData.note = String(note).slice(0, 500);
    }

    const updatedGuest = await Guest.findOneAndUpdate(
      { code },
      updateData,
      { returnDocument: 'after' }
    );

    if (!updatedGuest) {
      return NextResponse.json(
        { success: false, error: 'Không tìm thấy khách mời' },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      guest: JSON.parse(JSON.stringify(updatedGuest))
    });

  } catch (error: any) {
    console.error('RSVP error:', error);
    return NextResponse.json(
      { success: false, error: 'Có lỗi xảy ra: ' + error.message },
      { status: 500 }
    );
  }
}

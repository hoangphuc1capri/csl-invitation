// app/api/guest/club/[code]/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Guest from '@/models/Guest';

export async function GET(request, { params }) {
  try {
    await connectDB();
    const { code } = await params;
    
    // Get all guests registered under this club
    const guests = await Guest.find({ originalClubCode: code })
      .sort({ updatedAt: -1 })
      .lean();
    
    return NextResponse.json({
      success: true,
      guests: guests.map(g => ({
        _id: g._id.toString(),
        code: g.code,
        name: g.name,
        company: g.company,
        email: g.email,
        phone: g.phone,
        rsvp: g.rsvp,
        guestsCount: g.guestsCount,
        note: g.note,
        team: g.team,
        originalClubCode: g.originalClubCode,
        updatedAt: g.updatedAt
      }))
    });

  } catch (error) {
    console.error('Get club guests error:', error);
    return NextResponse.json(
      { success: false, error: 'Lỗi lấy danh sách khách CLB' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectDB();
    const { code } = await params;
    
    // Delete the club master record (code matches, originalClubCode is empty)
    await Guest.deleteOne({ code, originalClubCode: '' });
    
    // Delete all members registered under this club
    await Guest.deleteMany({ originalClubCode: code });
    
    return NextResponse.json({
      success: true,
      deletedCount: 1
    });

  } catch (error) {
    console.error('Delete club error:', error);
    return NextResponse.json(
      { success: false, error: 'Lỗi xóa CLB' },
      { status: 500 }
    );
  }
}

// app/api/guest/club/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Guest from '@/models/Guest';

function convertToSlug(text) {
  return text
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'd')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
}

export async function POST(request) {
  try {
    await connectDB();
    
    const { clubName } = await request.json();
    
    if (!clubName || !clubName.trim()) {
      return NextResponse.json(
        { success: false, error: 'Tên CLB không được trống' },
        { status: 400 }
      );
    }

    const name = clubName.trim();
    const code = 'clb-' + convertToSlug(name);
    
    // Check if club already exists
    const existing = await Guest.findOne({ code });
    if (existing) {
      return NextResponse.json({
        success: true,
        guest: {
          code: existing.code,
          name: existing.name,
          clubName: existing.clubName
        },
        message: 'CLB đã tồn tại'
      });
    }

    // Create new club guest
    const newGuest = await Guest.create({
      code,
      name,
      clubName: name,
      type: 'club',
      rsvp: 'pending',
      guestsCount: 0, // Will track number of registered members
      guests: 0
    });

    return NextResponse.json({
      success: true,
      guest: {
        code: newGuest.code,
        name: newGuest.name,
        clubName: newGuest.clubName
      }
    });

  } catch (error) {
    console.error('Create club error:', error);
    return NextResponse.json(
      { success: false, error: 'Lỗi tạo CLB: ' + error.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    await connectDB();
    
    // CLB master records have originalClubCode: '' (default)
    // Member records have originalClubCode set to the parent club's code
    const clubs = await Guest.find({
      code: /^clb-/,
      originalClubCode: ''
    })
      .sort({ createdAt: -1 })
      .lean();
    
    return NextResponse.json({
      success: true,
      clubs: clubs.map(c => ({
        code: c.code,
        name: c.name,
        clubName: c.clubName,
        guestsCount: c.guestsCount || 0
      }))
    });

  } catch (error) {
    console.error('Get clubs error:', error);
    return NextResponse.json(
      { success: false, error: 'Lỗi lấy danh sách CLB' },
      { status: 500 }
    );
  }
}

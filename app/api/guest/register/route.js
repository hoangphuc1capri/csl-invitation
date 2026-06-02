// app/api/guest/register/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Guest from '@/models/Guest';

function generateRandomCode(length = 6) {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export async function POST(request) {
  try {
    await connectDB();
    
    const { clubCode, name, team } = await request.json();
    
    if (!clubCode || !name || !team) {
      return NextResponse.json(
        { success: false, error: 'Thiếu thông tin bắt buộc' },
        { status: 400 }
      );
    }

    // Validate that the code looks like a club code
    if (!clubCode.startsWith('clb-')) {
      return NextResponse.json(
        { success: false, error: 'Mã CLB không hợp lệ' },
        { status: 404 }
      );
    }

    // Find the club guest by code prefix (avoids Mongoose 'type' field conflict)
    const clubGuest = await Guest.findOne({
      code: clubCode,
      $or: [
        { originalClubCode: { $exists: false } },
        { originalClubCode: '' }
      ]
    });
    if (!clubGuest) {
      return NextResponse.json(
        { success: false, error: 'Mã CLB không hợp lệ' },
        { status: 404 }
      );
    }

    // Check if person already registered
    const existingGuest = await Guest.findOne({ 
      originalClubCode: clubCode,
      name: name.trim(),
      team: team.trim()
    });
    if (existingGuest) {
      return NextResponse.json(
        { success: false, error: 'Bạn đã đăng ký với thông tin này rồi' },
        { status: 400 }
      );
    }

    // Create new individual guest under this club
    const newCode = `${clubCode}-${generateRandomCode()}`;
    const newGuest = await Guest.create({
      code: newCode,
      name: name.trim(),
      type: 'club',
      clubName: clubGuest.clubName || clubGuest.name,
      team: team.trim(),
      rsvp: 'confirmed',
      originalClubCode: clubCode,
      guestsCount: 1
    });

    // Update club guest to track registration count
    await Guest.findByIdAndUpdate(clubGuest._id, {
      $inc: { guestsCount: 1 }
    });

    return NextResponse.json({
      success: true,
      guest: {
        code: newCode,
        name: newGuest.name,
        clubName: newGuest.clubName,
        team: newGuest.team
      }
    });

  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { success: false, error: 'Lỗi đăng ký: ' + error.message },
      { status: 500 }
    );
  }
}

// app/api/admin/guests/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Guest from '@/models/Guest';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const password = searchParams.get('password');

  if (!password || password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json(
      { success: false, error: 'Không có quyền truy cập.' },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    // Individual guests: code does NOT start with 'clb-', also exclude club members
    const guests = await Guest.find({
      code: { $not: /^clb-/ },
      $or: [
        { originalClubCode: { $exists: false } },
        { originalClubCode: '' }
      ]
    })
      .sort({ rsvp: 1, updatedAt: -1 })
      .lean();
    
    return NextResponse.json({ 
      success: true, 
      guests: JSON.parse(JSON.stringify(guests)) 
    });
  } catch (error) {
    console.error('Error loading guests:', error);
    return NextResponse.json(
      { success: false, error: 'Lỗi tải dữ liệu: ' + error.message },
      { status: 500 }
    );
  }
}

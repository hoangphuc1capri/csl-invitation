// app/api/admin/guests/route.ts
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Guest from '@/models/Guest';

export async function GET(request: Request) {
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
    const guests = await (Guest as any).find({})
      .sort({ rsvp: 1, updatedAt: -1 })
      .lean();
    
    return NextResponse.json({ 
      success: true, 
      guests: JSON.parse(JSON.stringify(guests)) 
    });
  } catch (error: any) {
    console.error('Error loading guests:', error);
    return NextResponse.json(
      { success: false, error: 'Lỗi tải dữ liệu: ' + error.message },
      { status: 500 }
    );
  }
}

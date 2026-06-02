// app/api/import/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Guest from '@/models/Guest';

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    const guestList = Array.isArray(body) ? body : [body];

    if (guestList.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Danh sách khách mời trống' },
        { status: 400 }
      );
    }

    let addedCount = 0;
    let errorMessages = [];

    for (const item of guestList) {
      if (!item.code || !item.name) {
        errorMessages.push(`Thiếu thông tin cho: ${item.name || 'Unknown'}`);
        continue;
      }

      try {
        await Guest.findOneAndUpdate(
          { code: item.code.trim() },
          { 
            $set: {
              name: item.name.trim(),
              company: item.company?.trim() || '',
              email: item.email?.trim() || '',
              phone: item.phone?.trim() || ''
            },
            $setOnInsert: { type: 'individual', rsvp: 'pending' }
          },
          { upsert: true, new: true }
        );
        addedCount++;
      } catch (err) {
        errorMessages.push(`Lỗi khi thêm ${item.name}: ${err.message}`);
      }
    }

    return NextResponse.json({
      success: true,
      message: `Đã thêm ${addedCount} khách mời thành công.`,
      errors: errorMessages.length > 0 ? errorMessages : undefined
    });

  } catch (error) {
    console.error('Import error:', error);
    return NextResponse.json(
      { success: false, error: 'Lỗi đồng bộ: ' + error.message },
      { status: 500 }
    );
  }
}

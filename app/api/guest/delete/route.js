// app/api/guest/delete/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Guest from '@/models/Guest';

export async function DELETE(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const id = searchParams.get('id');
    
    let guest;
    if (code) {
      guest = await Guest.findOneAndDelete({ code });
    } else if (id) {
      guest = await Guest.findByIdAndDelete(id);
    } else {
      return NextResponse.json(
        { success: false, error: 'Thiếu thông tin' },
        { status: 400 }
      );
    }
    
    if (!guest) {
      return NextResponse.json(
        { success: false, error: 'Không tìm thấy khách mời' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Đã xóa "${guest.name}"`
    });

  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json(
      { success: false, error: 'Lỗi xóa: ' + error.message },
      { status: 500 }
    );
  }
}

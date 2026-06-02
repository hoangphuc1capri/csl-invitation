// app/api/guest/[id]/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Guest from '@/models/Guest';

export async function DELETE(request, { params }) {
  try {
    await connectDB();
    const { id } = params;
    
    const guest = await Guest.findByIdAndDelete(id);
    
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

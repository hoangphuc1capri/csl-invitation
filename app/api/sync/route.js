// app/api/sync/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Guest from '@/models/Guest';
import Papa from 'papaparse';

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

export async function GET() {
  const csvUrl = process.env.GOOGLE_SHEET_CSV_URL;

  if (!csvUrl) {
    return NextResponse.json(
      { success: false, error: 'Chưa cấu hình GOOGLE_SHEET_CSV_URL' },
      { status: 400 }
    );
  }

  try {
    await connectDB();

    const response = await fetch(csvUrl, { cache: 'no-store' });
    const csvText = await response.text();

    const parsedData = Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim()
    });

    const rows = parsedData.data;
    
    // Xoá tất cả khách mời cũ
    await Guest.deleteMany({});
    
    // Tạo lại danh sách từ sheet
    const nameKeys = ['TÊN ĐỐI TÁC', 'Tên đối tác', 'Tên', 'Name', 'name'];
    const newGuests = [];

    for (const row of rows) {
      let name = null;
      
      for (const key of nameKeys) {
        if (row[key] && String(row[key]).trim()) {
          name = String(row[key]).trim();
          break;
        }
      }

      if (name) {
        const autoCode = convertToSlug(name);
        newGuests.push({
          code: autoCode,
          name,
          company: '',
          type: 'individual',
          rsvp: 'pending',
          updatedAt: new Date()
        });
      }
    }

    // Chèn tất cả khách mời mới
    if (newGuests.length > 0) {
      await Guest.insertMany(newGuests);
    }

    return NextResponse.json({
      success: true,
      message: `Đã đồng bộ ${newGuests.length} khách mời từ Google Sheet.`
    });

  } catch (error) {
    console.error('Sync error:', error);
    return NextResponse.json(
      { success: false, error: 'Lỗi đồng bộ: ' + error.message },
      { status: 500 }
    );
  }
}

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
      transformHeader: (header) => header.trim()
    });

    const rows = parsedData.data;
    // Lặp qua danh sách và sử dụng upsert để giữ nguyên RSVP và dữ liệu CLB
    
    const nameKeys = ['TÊN ĐỐI TÁC', 'Tên đối tác', 'Tên', 'Name', 'name'];
    let updatedCount = 0;
    let insertedCount = 0;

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
        
        // Kiểm tra xem khách mời đã tồn tại chưa
        const existingGuest = await Guest.findOne({ code: autoCode });
        
        if (!existingGuest) {
          // Thêm mới nếu chưa tồn tại
          await Guest.create({
            code: autoCode,
            name,
            company: '',
            type: 'individual',
            rsvp: 'pending',
            updatedAt: new Date()
          });
          insertedCount++;
        } else {
          // Cập nhật tên nếu đã tồn tại nhưng giữ nguyên các trường khác (rsvp, etc)
          await Guest.updateOne(
            { code: autoCode },
            { $set: { name, updatedAt: new Date() } }
          );
          updatedCount++;
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: `Đã đồng bộ thành công. Thêm mới: ${insertedCount}, Cập nhật: ${updatedCount} khách mời.`
    });

  } catch (error) {
    console.error('Sync error:', error);
    return NextResponse.json(
      { success: false, error: 'Lỗi đồng bộ: ' + error.message },
      { status: 500 }
    );
  }
}

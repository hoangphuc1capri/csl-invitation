// app/api/sync/route.ts
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Guest from '@/models/Guest';
import Papa from 'papaparse';

function convertToSlug(text: string): string {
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
      transformHeader: (header: string) => header.trim()
    });

    const rows = parsedData.data as any[];
    let updatedCount = 0;

    // Support multiple column name variations
    const nameKeys = ['TÊN ĐỐI TÁC', 'Tên đối tác', 'Tên', 'Name', 'name'];
    const companyKeys = ['CÔNG TY', 'Công ty', 'Company', 'company', 'Tổ chức'];

    for (const row of rows) {
      let name = null;
      let company = '';
      
      // Find name
      for (const key of nameKeys) {
        if (row[key] && String(row[key]).trim()) {
          name = String(row[key]).trim();
          break;
        }
      }

      // Find company
      for (const key of companyKeys) {
        if (row[key] && String(row[key]).trim()) {
          company = String(row[key]).trim();
          break;
        }
      }

      if (name) {
        const autoCode = convertToSlug(name);

        await Guest.findOneAndUpdate(
          { code: autoCode },
          { 
            name,
            company,
            rsvp: 'pending',
            updatedAt: new Date()
          },
          { upsert: true, returnDocument: 'after' }
        );
        updatedCount++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Đã đồng bộ ${updatedCount} khách mời từ Google Sheet.`
    });

  } catch (error: any) {
    console.error('Sync error:', error);
    return NextResponse.json(
      { success: false, error: 'Lỗi đồng bộ: ' + error.message },
      { status: 500 }
    );
  }
}

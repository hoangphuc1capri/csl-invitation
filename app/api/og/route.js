// app/api/og/route.js
import { ImageResponse } from '@vercel/og';

export const runtime = 'edge';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  
  const name = searchParams.get('name') || 'Quý Khách';
  const eventDate = searchParams.get('date') || '10 Tháng 10, 2026';
  const company = searchParams.get('company') || 'Cựu sinh viên Khóa 2020';

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#F7F3ED',
          backgroundImage: 'linear-gradient(135deg, #F7F3ED 0%, #EDE6DB 100%)',
          fontSize: 48,
          fontFamily: 'serif',
        }}
      >
        {/* Decorative top border */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 8,
            background: 'linear-gradient(90deg, #B56543, #D45D3B, #738A7C)',
          }}
        />

        {/* Background pattern */}
        <div
          style={{
            position: 'absolute',
            top: 80,
            right: 60,
            width: 200,
            height: 200,
            borderRadius: 100,
            background: 'linear-gradient(135deg, rgba(181, 101, 67, 0.1), rgba(115, 138, 124, 0.1))',
          }}
        />

        {/* Main content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
          }}
        >
          {/* Logo/Brand */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              marginBottom: 20,
            }}
          >
            <span style={{ color: '#B56543', fontSize: 72, fontWeight: 'bold' }}>HỒN</span>
            <span style={{ color: '#8B6B4F', fontSize: 72, fontWeight: 'bold' }}>GỐM</span>
          </div>

          {/* Decorative line */}
          <div
            style={{
              width: 200,
              height: 2,
              background: 'linear-gradient(90deg, transparent, #B56543, transparent)',
              marginVertical: 16,
            }}
          />

          {/* Invitation text */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <span style={{ color: '#9A8B7A', fontSize: 24, letterSpacing: 4 }}>TRÂN TRỌNG KÍNH MỜI</span>
            <span style={{ color: '#5D4E3C', fontSize: 64, fontWeight: 'bold' }}>{name}</span>
          </div>

          {/* Event info */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              marginTop: 24,
            }}
          >
            <span style={{ color: '#8B6B4F', fontSize: 28 }}>{company}</span>
            <span style={{ color: '#738A7C', fontSize: 32, fontWeight: 'bold' }}>{eventDate}</span>
          </div>

          {/* Quote */}
          <div
            style={{
              position: 'absolute',
              bottom: 100,
              color: '#9A8B7A',
              fontSize: 22,
              fontStyle: 'italic',
              letterSpacing: 2,
            }}
          >
            từ đất sét thô qua lửa nung đến men lấp lánh
          </div>
        </div>

        {/* Bottom decorative border */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 8,
            background: 'linear-gradient(90deg, #738A7C, #B56543, #D45D3B)',
          }}
        />
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}

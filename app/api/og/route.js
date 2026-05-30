// app/api/og/route.js
import { ImageResponse } from '@vercel/og';

export const runtime = 'edge';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  
  const name = searchParams.get('name') || 'Quý Khách';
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
          backgroundImage: 'linear-gradient(180deg, #F7F3ED 0%, #EDE6DB 100%)',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        {/* Top decorative bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 12,
            display: 'flex',
          }}
        >
          <div style={{ flex: 1, background: '#B56543' }} />
          <div style={{ flex: 1, background: '#D45D3B' }} />
          <div style={{ flex: 1, background: '#738A7C' }} />
        </div>

        {/* Left decorative element */}
        <div
          style={{
            position: 'absolute',
            top: 120,
            left: 60,
            width: 120,
            height: 120,
            borderRadius: 60,
            background: 'linear-gradient(135deg, rgba(181, 101, 67, 0.15), rgba(115, 138, 124, 0.1))',
          }}
        />

        {/* Right decorative element */}
        <div
          style={{
            position: 'absolute',
            bottom: 140,
            right: 80,
            width: 100,
            height: 100,
            borderRadius: 50,
            background: 'linear-gradient(135deg, rgba(115, 138, 124, 0.12), rgba(181, 101, 67, 0.08))',
          }}
        />

        {/* Main content container */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingHorizontal: 60,
          }}
        >
          {/* Brand name */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              marginBottom: 30,
            }}
          >
            <span style={{ color: '#B56543', fontSize: 80, fontWeight: 700 }}>HỒN</span>
            <div
              style={{
                width: 4,
                height: 50,
                background: 'linear-gradient(180deg, #D45D3B, #738A7C)',
                borderRadius: 2,
              }}
            />
            <span style={{ color: '#8B6B4F', fontSize: 80, fontWeight: 700 }}>GỐM</span>
          </div>

          {/* Decorative line */}
          <div
            style={{
              width: 280,
              height: 3,
              background: 'linear-gradient(90deg, transparent, #B56543, transparent)',
              marginBottom: 30,
            }}
          />

          {/* Invitation label */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div style={{ width: 30, height: 2, background: '#9A8B7A' }} />
            <span style={{ color: '#9A8B7A', fontSize: 22, letterSpacing: 6 }}>TRÂN TRỌNG KÍNH MỜI</span>
            <div style={{ width: 30, height: 2, background: '#9A8B7A' }} />
          </div>

          {/* Guest name */}
          <span style={{ color: '#5D4E3C', fontSize: 72, fontWeight: 800, marginBottom: 16 }}>{name}</span>

          {/* Company */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              marginTop: 12,
            }}
          >
            <div style={{ width: 60, height: 1, background: '#B56543', opacity: 0.5 }} />
            <span style={{ color: '#8B6B4F', fontSize: 28 }}>{company}</span>
            <div style={{ width: 60, height: 1, background: '#B56543', opacity: 0.5 }} />
          </div>

          {/* Event info card */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              marginTop: 30,
              padding: 24,
              background: 'rgba(255, 255, 255, 0.6)',
              borderRadius: 16,
              border: '1px solid rgba(181, 101, 67, 0.2)',
            }}
          >
            <span style={{ color: '#738A7C', fontSize: 26, fontWeight: 600 }}>10 Tháng 10, 2026</span>
            <span style={{ color: '#9A8B7A', fontSize: 22 }}>18:00</span>
          </div>

          {/* Quote */}
          <div
            style={{
              position: 'absolute',
              bottom: 80,
              color: '#9A8B7A',
              fontSize: 20,
              fontStyle: 'italic',
              letterSpacing: 2,
            }}
          >
            từ đất sét thô qua lửa nung đến men lấp lánh
          </div>
        </div>

        {/* Bottom decorative bar */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 12,
            display: 'flex',
          }}
        >
          <div style={{ flex: 1, background: '#738A7C' }} />
          <div style={{ flex: 1, background: '#B56543' }} />
          <div style={{ flex: 1, background: '#D45D3B' }} />
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}

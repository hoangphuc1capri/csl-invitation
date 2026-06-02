// app/api/og/route.js
import { ImageResponse } from '@vercel/og';

export const runtime = 'edge';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  
  const name = searchParams.get('name') || 'Quý Khách';
  const company = searchParams.get('company') || '';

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
          backgroundColor: '#1a1612',
          backgroundImage: 'radial-gradient(ellipse at center, #2d2419 0%, #1a1612 70%)',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        {/* Top gradient bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 6,
            background: 'linear-gradient(90deg, #B56543, #D45D3B, #738A7C)',
          }}
        />

        {/* Decorative circle top left */}
        <div
          style={{
            position: 'absolute',
            top: -80,
            left: -80,
            width: 300,
            height: 300,
            borderRadius: 150,
            background: 'radial-gradient(circle, rgba(181, 101, 67, 0.3) 0%, transparent 70%)',
          }}
        />

        {/* Decorative circle bottom right */}
        <div
          style={{
            position: 'absolute',
            bottom: -100,
            right: -100,
            width: 400,
            height: 400,
            borderRadius: 200,
            background: 'radial-gradient(circle, rgba(115, 138, 124, 0.25) 0%, transparent 70%)',
          }}
        />

        {/* Main content container */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingHorizontal: 60,
            zIndex: 10,
          }}
        >
          {/* Small decorative line above */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              marginBottom: 24,
            }}
          >
            <div style={{ width: 80, height: 1, background: 'linear-gradient(90deg, transparent, #B56543)' }} />
            <span style={{ color: '#B56543', fontSize: 24, letterSpacing: 8, fontWeight: 500 }}>THIỆP MỜI</span>
            <div style={{ width: 80, height: 1, background: 'linear-gradient(90deg, #B56543, transparent)' }} />
          </div>

          {/* Large Brand name */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 24,
              marginBottom: 40,
            }}
          >
            <span style={{ color: '#D4A574', fontSize: 100, fontWeight: 800, letterSpacing: 8 }}>HỒN</span>
            <div
              style={{
                width: 6,
                height: 70,
                background: 'linear-gradient(180deg, #D45D3B, #738A7C)',
                borderRadius: 3,
              }}
            />
            <span style={{ color: '#C4956A', fontSize: 100, fontWeight: 800, letterSpacing: 8 }}>GỐM</span>
          </div>

          {/* Decorative divider */}
          <div
            style={{
              width: 400,
              height: 2,
              background: 'linear-gradient(90deg, transparent, #B56543, #D45D3B, #738A7C, transparent)',
              marginBottom: 40,
            }}
          />

          {/* Invitation text */}
          <span style={{ color: '#E8D5C4', fontSize: 28, letterSpacing: 4, marginBottom: 20 }}>
            TRÂN TRỌNG KÍNH MỜI
          </span>

          {/* Guest name - main focus */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              marginBottom: 24,
            }}
          >
            <span style={{ color: '#F5E6D3', fontSize: 80, fontWeight: 800, textShadow: '0 4px 20px rgba(181, 101, 67, 0.5)' }}>
              {name}
            </span>
            {company && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  marginTop: 12,
                }}
              >
                <div style={{ width: 60, height: 1, background: 'linear-gradient(90deg, transparent, #B56543)' }} />
                <span style={{ color: '#D4A574', fontSize: 32, fontWeight: 500 }}>{company}</span>
                <div style={{ width: 60, height: 1, background: 'linear-gradient(90deg, #B56543, transparent)' }} />
              </div>
            )}
          </div>

          {/* Event info card */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              paddingVertical: 20,
              paddingHorizontal: 40,
              background: 'rgba(181, 101, 67, 0.15)',
              borderRadius: 16,
              border: '1px solid rgba(181, 101, 67, 0.3)',
            }}
          >
            <span style={{ color: '#E8D5C4', fontSize: 32, fontWeight: 700, letterSpacing: 2 }}>10 Tháng 10, 2026</span>
            <span style={{ color: '#D4A574', fontSize: 26 }}>18:00</span>
          </div>
        </div>

        {/* Bottom quote */}
        <div
          style={{
            position: 'absolute',
            bottom: 50,
            color: '#8B7B6B',
            fontSize: 22,
            fontStyle: 'italic',
            letterSpacing: 2,
          }}
        >
          từ đất sét thô qua lửa nung đến men lấp lánh
        </div>

        {/* Bottom gradient bar */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 6,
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

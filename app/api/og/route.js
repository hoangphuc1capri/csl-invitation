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
          backgroundColor: '#2d2419',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        {/* Top bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            background: '#B56543',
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
          {/* Brand */}
          <span style={{ color: '#D4A574', fontSize: 64, fontWeight: 800, letterSpacing: 12 }}>
            HỒN GỐM
          </span>

          {/* Divider */}
          <div
            style={{
              width: 120,
              height: 2,
              background: '#B56543',
              marginVertical: 16,
            }}
          />

          {/* Guest name */}
          <span style={{ color: '#F5E6D3', fontSize: 72, fontWeight: 700 }}>
            {name}
          </span>

          {/* Company if exists */}
          {company && (
            <span style={{ color: '#D4A574', fontSize: 36 }}>
              {company}
            </span>
          )}
        </div>

        {/* Bottom bar */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 4,
            background: '#B56543',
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

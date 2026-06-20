import QRCode from 'qrcode';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get('url') || 'https://hon-gom.vercel.app';

  try {
    const qrDataUrl = await QRCode.toDataURL(url, {
      width: 400,
      margin: 2,
      color: {
        dark: '#B56543',
        light: '#F7F3ED'
      },
      errorCorrectionLevel: 'M'
    });

    return new Response(qrDataUrl, {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=86400'
      }
    });
  } catch (error) {
    console.error('QR Code generation error:', error);
    return new Response(JSON.stringify({ error: 'Failed to generate QR code' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

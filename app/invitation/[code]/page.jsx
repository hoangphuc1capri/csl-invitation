// app/invitation/[code]/page.jsx
import connectDB from '@/lib/mongodb';
import Guest from '@/models/Guest';
import CinematicInvitation from './CinematicInvitation';

async function getGuestData(code) {
  try {
    await connectDB();
    const guest = await Guest.findOne({ code }).lean();
    if (!guest) return null;
    return JSON.parse(JSON.stringify(guest));
  } catch (error) {
    console.error('Error fetching guest:', error);
    return null;
  }
}

// Event date: October 10, 2026 at 18:00
const EVENT_DATE = '2026-10-10T18:00:00';

export async function generateMetadata({ params }) {
  const { code } = await params;
  const guest = await getGuestData(code);
  
  const name = guest?.name || 'Quý Khách';
  const company = guest?.company || 'Cựu sinh viên Khóa 2020';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://hon-gom.vercel.app';
  const ogImageUrl = `${siteUrl}/api/og?name=${encodeURIComponent(name)}&company=${encodeURIComponent(company)}`;

  return {
    title: `Hồn Gốm - Lời mời dành cho ${name}`,
    description: `Trân trọng kính mời ${name} - ${company} đến với sự kiện Hồn Gốm`,
    metadataBase: new URL(siteUrl),
    openGraph: {
      title: 'Hồn Gốm - Thiệp Mời',
      description: `Trân trọng kính mời ${name} - ${company}`,
      url: `${siteUrl}/invitation/${code}`,
      siteName: 'Hồn Gốm',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: 'Hồn Gốm Invitation',
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Hồn Gốm - Thiệp Mời',
      description: `Trân trọng kính mời ${name} - ${company}`,
      images: [ogImageUrl],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function InvitationPage({ params }) {
  const { code } = await params;
  const guest = await getGuestData(code);

  if (!guest) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-rose-50 flex flex-col justify-center items-center text-slate-800 p-4">
        <div className="text-center space-y-4 animate-fade-in">
          <div className="w-24 h-24 mx-auto bg-red-100 rounded-full flex items-center justify-center shadow-lg">
            <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-rose-500" style={{ fontFamily: 'var(--font-display)' }}>Lời Mời Không Hợp Lệ</h1>
          <p className="text-slate-500 font-medium">Rất tiếc, chúng tôi không tìm thấy thông tin của mã thư mời này.</p>
          <p className="text-sm text-slate-400">Vui lòng liên hệ ban tổ chức để được hỗ trợ.</p>
        </div>
      </div>
    );
  }

  return <CinematicInvitation guest={guest} />;
}

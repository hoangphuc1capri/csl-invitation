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

// Mốc thời gian sự kiện chính xác: 18:00 ngày 03/07/2026
const EVENT_DATE = '2026-07-03T18:00:00';

export async function generateMetadata({ params }) {
  const { code } = await params;
  const guest = await getGuestData(code);
  
  const name = guest?.name || 'Quý Khách';
  const company = guest?.company || '';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://csl-invitation.vercel.app';
  
  // Sử dụng dấu thời gian cập nhật để xóa cache hình ảnh cũ trên Zalo/Facebook khi thông tin thay đổi
  const version = guest?.updatedAt ? new Date(guest.updatedAt).getTime() : Date.now();
  const ogImageUrl = `${siteUrl}/api/og?name=${encodeURIComponent(name)}&company=${encodeURIComponent(company)}&v=${version}`;

  return {
    title: `Hồn Gốm - Lời mời dành cho ${name}`,
    description: `Trân trọng kính mời ${name} ${company ? `(${company})` : ''} đến với sự kiện Hồn Gốm tại UEF.`,
    metadataBase: new URL(siteUrl),
    openGraph: {
      title: `Hồn Gốm - Thư Mời Kính Gửi ${name}`,
      description: `Trân trọng kính mời ${name} ${company ? `(${company})` : ''} đến với sự kiện Hồn Gốm`,
      url: `${siteUrl}/invitation/${code}`,
      siteName: 'Hồn Gốm',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `Hồn Gốm Invitation for ${name}`,
          type: 'image/png',
        },
      ],
      type: 'website',
      locale: 'vi_VN',
    },
    twitter: {
      card: 'summary_large_image',
      title: `Hồn Gốm - Thư Mời Kính Gửi ${name}`,
      description: `Trân trọng kính mời ${name} ${company ? `(${company})` : ''} đến với sự kiện Hồn Gốm`,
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
      <div className="min-h-screen bg-[#F7F3ED] flex flex-col justify-center items-center text-[#5D4E3C] p-4">
        <div className="text-center space-y-4 max-w-md">
          <div className="w-20 h-20 mx-auto bg-[#B56543]/10 rounded-full flex items-center justify-center shadow-md">
            <svg className="w-10 h-10 text-[#B56543]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#5D4E3C]">Mã Lời Mời Không Hợp Lệ</h1>
          <p className="text-[#8B6B4F] text-sm leading-relaxed">Rất tiếc, chúng tôi không tìm thấy thông tin của mã thư mời này trong hệ thống.</p>
          <p className="text-xs text-[#9A8B7A]">Vui lòng kiểm tra lại đường dẫn hoặc liên hệ ban tổ chức để được hỗ trợ.</p>
        </div>
      </div>
    );
  }

  return <CinematicInvitation guest={guest} />;
}
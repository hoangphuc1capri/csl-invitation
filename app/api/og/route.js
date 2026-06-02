import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const name = searchParams.get('name') || 'Quý Khách';
    const company = searchParams.get('company') || 'Cựu sinh viên';

    // Tải phông chữ serif Cormorant Garamond để hiển thị tên trang trọng
    const fontSerif = await fetch(
      new URL('https://fonts.gstatic.com/s/cormorantgaramond/v16/co3bmX5slLd8J-pYNPIdFLUpasXuy7SJDg.ttf')
    ).then((res) => res.arrayBuffer());

    // Tải phông chữ sans-serif Quicksand làm phông chữ cơ bản của dự án
    const fontSans = await fetch(
      new URL('https://fonts.gstatic.com/s/quicksand/v30/6xKtdSZaM9iEnyLH_Z7Vglv9.ttf')
    ).then((res) => res.arrayBuffer());

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#FDFBF7',
            padding: '50px 70px',
            position: 'relative',
            fontFamily: 'Quicksand, sans-serif',
          }}
        >
          {/* Họa tiết lưới gốm chìm mộc mạc phía sau nền thiệp */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: 0.05,
              backgroundImage: 'radial-gradient(#8B6B4F 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />

          {/* Khung viền chỉ đôi tinh xảo màu đất nung */}
          <div
            style={{
              position: 'absolute',
              top: '25px',
              bottom: '25px',
              left: '25px',
              right: '25px',
              border: '1px solid rgba(181, 101, 67, 0.15)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '30px',
              bottom: '30px',
              left: '30px',
              right: '30px',
              border: '2px solid rgba(181, 101, 67, 0.35)',
            }}
          />

          {/* Khối nội dung thư mời bên trái */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              width: '58%',
              height: '100%',
              justifyContent: 'center',
              zIndex: 10,
            }}
          >
            <span
              style={{
                fontSize: '13px',
                fontWeight: 700,
                letterSpacing: '0.3em',
                color: '#B56543',
                marginBottom: '12px',
                textTransform: 'uppercase',
              }}
            >
              Lời Mời Trân Trọng • Sự Kiện Hồn Gốm
            </span>

            <h1
              style={{
                fontSize: '44px',
                fontWeight: 600,
                color: '#5D4E3C',
                lineHeight: '1.2',
                margin: '0 0 6px 0',
                fontFamily: 'Cormorant Garamond, serif',
                textOverflow: 'ellipsis',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
              }}
            >
              Kính gửi: {name}
            </h1>

            <span
              style={{
                fontSize: '16px',
                color: '#8B6B4F',
                fontStyle: 'italic',
                marginBottom: '35px',
                textOverflow: 'ellipsis',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
              }}
            >
              {company}
            </span>

            {/* Chi tiết sự kiện với đường chỉ phân tách màu men xanh ngọc */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                borderLeft: '3px solid #738A7C',
                paddingLeft: '20px',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', fontWeight: 700, color: '#5D4E3C' }}>⏱ THỜI GIAN:</span>
                <span style={{ fontSize: '14px', color: '#8B6B4F', marginLeft: '8px' }}>
                  18:00 • Thứ Sáu, Ngày 03/07/2026
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '14px', fontWeight: 700, color: '#5D4E3C' }}>📍 ĐỊA ĐIỂM:</span>
                <span style={{ fontSize: '13px', color: '#8B6B4F', marginTop: '3px', lineHeight: '1.4' }}>
                  Tầng 4, Đại học Kinh tế - Tài chính UEF
                  <br />
                  <span style={{ fontSize: '11px', color: '#9A8B7A' }}>
                    Cơ sở 161 Điện Biên Phủ, Phường Gia Định, TPHCM
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Mô hình bình gốm Ombre nhạt vẽ vàng bên phải */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '35%',
              height: '100%',
              zIndex: 10,
            }}
          >
            <svg
              viewBox="0 0 100 150"
              style={{
                width: '190px',
                height: '285px',
                filter: 'drop-shadow(0px 12px 20px rgba(107,179,164,0.15))',
              }}
            >
              <defs>
                {/* Dải gradient xanh ngọc nhạt chuyển tiếp beige sữa đồng bộ */}
                <linearGradient id="softJadeOmbre" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#F4EFE2" />
                  <stop offset="25%" stopColor="#ECE0CC" />
                  <stop offset="50%" stopColor="#BCE4DB" />
                  <stop offset="80%" stopColor="#96D4C7" />
                  <stop offset="100%" stopColor="#6BB3A4" />
                </linearGradient>
              </defs>

              <ellipse cx="50" cy="142" rx="20" ry="4" fill="#8B6B4F" opacity="0.12" />

              {/* Thân bình dáng cao thon mượt mà */}
              <path
                d="M38,135 Q34,135 34,125 Q34,105 45,95 Q56,85 58,72 Q60,54 55,42 L52,24 L48,24 L45,42 Q40,54 42,72 Q44,85 55,95 Q66,105 66,125 Q66,135 62,135 Z"
                fill="url(#softJadeOmbre)"
              />

              <ellipse cx="50" cy="24" rx="14" ry="4" fill="#F4EFE2" stroke="#32685E" strokeWidth="1" />

              <path
                d="M37,118 Q50,122 63,118"
                stroke="#32685E"
                strokeWidth="1.5"
                fill="none"
                opacity="0.5"
              />
              <path
                d="M35,108 Q50,112 65,108"
                stroke="#32685E"
                strokeWidth="1.5"
                fill="none"
                opacity="0.5"
              />

              {/* Hoa văn sen cổ trang nhã */}
              <path
                d="M50,88 Q57,98 50,108 Q43,98 50,88 Z"
                fill="#D6AA5F"
                stroke="#32685E"
                strokeWidth="1"
              />
              <path
                d="M50,92 Q62,100 50,108 Q38,100 50,92 Z"
                fill="#D6AA5F"
                stroke="#32685E"
                strokeWidth="1"
                opacity="0.8"
              />
              <circle cx="50" cy="99" r="2.2" fill="#F4EFE2" />
            </svg>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        fonts: [
          {
            name: 'Cormorant Garamond',
            data: fontSerif,
            style: 'normal',
          },
          {
            name: 'Quicksand',
            data: fontSans,
            style: 'normal',
          },
        ],
      }
    );
  } catch (error) {
    console.error('Lỗi khi sinh ảnh Open Graph:', error);
    return new Response('Lỗi hệ thống khi tải hình ảnh xem trước.', { status: 500 });
  }
}
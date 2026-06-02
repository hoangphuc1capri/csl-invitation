import { ImageResponse } from 'next/og';

export const runtime = 'edge';

// Hàm tải phông chữ động từ Google Fonts, subset hóa ký tự để đạt hiệu năng tải nhanh nhất
async function loadGoogleFont(fontFamily, text) {
  try {
    const url = `https://fonts.googleapis.com/css2?family=${fontFamily}&text=${encodeURIComponent(text)}`;
    
    const css = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.4430.212 Safari/537.36',
      },
    }).then((res) => res.text());

    const resource = css.match(/src: url\((.+)\) format\('(opentype|truetype)'\)/) 
                   || css.match(/src: url\((.+)\)/);

    if (resource && resource[1]) {
      const response = await fetch(resource[1]);
      if (response.ok) {
        return await response.arrayBuffer();
      }
    }
  } catch (err) {
    console.error(`Không thể tải phông chữ ${fontFamily}:`, err);
  }
  return null;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const name = searchParams.get('name') || 'Quý Khách';

    const options = {
      width: 1200,
      height: 630,
    };

    // Tối ưu hóa chuỗi ký tự cần tải phông chữ (chỉ tải các chữ có xuất hiện trên thiệp)
    const serifText = `HỒN GỐM Kính gửi: ${name}`;
    const sansText = `THƯ MỜI SỰ KIỆN`;

    const [serifBuffer, sansBuffer] = await Promise.all([
      loadGoogleFont('Cormorant Garamond', serifText),
      loadGoogleFont('Quicksand', sansText),
    ]);

    if (serifBuffer && sansBuffer) {
      options.fonts = [
        {
          name: 'Cormorant Garamond',
          data: serifBuffer,
          style: 'normal',
        },
        {
          name: 'Quicksand',
          data: sansBuffer,
          style: 'normal',
        },
      ];
    }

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
            padding: '60px 80px',
            position: 'relative',
          }}
        >
          {/* Khung viền chỉ đôi đất nung nghệ thuật */}
          <div
            style={{
              position: 'absolute',
              top: '25px',
              bottom: '25px',
              left: '25px',
              right: '25px',
              border: '1px solid rgba(181, 101, 67, 0.15)',
              display: 'flex',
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
              display: 'flex',
            }}
          />

          {/* Cột Trái: Chỉ hiển thị nhãn Sự kiện, Tên dự án "HỒN GỐM" và Tên khách mời */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              width: '60%',
              height: '100%',
              justifyContent: 'center',
              zIndex: 10,
            }}
          >
            <span
              style={{
                fontSize: '14px',
                fontWeight: 700,
                letterSpacing: '0.4em',
                color: '#B56543',
                marginBottom: '20px',
                textTransform: 'uppercase',
                fontFamily: 'Quicksand, sans-serif',
              }}
            >
              Thư Mời Sự Kiện
            </span>

            <h1
              style={{
                fontSize: '68px',
                fontWeight: 700,
                letterSpacing: '0.12em',
                color: '#8B6B4F',
                margin: '0 0 20px 0',
                fontFamily: 'Cormorant Garamond, serif',
                textTransform: 'uppercase',
              }}
            >
              HỒN GỐM
            </h1>

            {/* Đường gạch ngang tối giản phân tách màu men ngọc */}
            <div
              style={{
                width: '60px',
                height: '2px',
                backgroundColor: '#738A7C',
                marginBottom: '25px',
              }}
            />

            <p
              style={{
                fontSize: '32px',
                fontWeight: 400,
                color: '#5D4E3C',
                margin: 0,
                fontFamily: 'Cormorant Garamond, serif',
                fontStyle: 'italic',
              }}
            >
              Kính gửi: {name}
            </p>
          </div>

          {/* Cột Phải: Hình vẽ bình gốm phẳng Ombre xanh ngọc nhạt nhã nhặn */}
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
                width: '200px',
                height: '300px',
              }}
            >
              {/* Bóng đổ gốm */}
              <ellipse cx="50" cy="142" rx="20" ry="4" fill="#8B6B4F" opacity="0.12" />

              {/* Thân bình dáng cao màu xanh ngọc nhạt phẳng */}
              <path
                d="M38,135 Q34,135 34,125 Q34,105 45,95 Q56,85 58,72 Q60,54 55,42 L52,24 L48,24 L45,42 Q40,54 42,72 Q44,85 55,95 Q66,105 66,125 Q66,135 62,135 Z"
                fill="#6BB3A4"
              />

              {/* Miệng bình màu kem */}
              <ellipse cx="50" cy="24" rx="14" ry="4" fill="#F4EFE2" stroke="#32685E" strokeWidth="1" />

              {/* Họa tiết cổ */}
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

              {/* Hoa văn sen vẽ vàng kim phẳng */}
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
      options
    );
  } catch (error) {
    console.error('Lỗi khi sinh ảnh Open Graph tối giản:', error);
    return new Response('Lỗi hệ thống khi tải hình ảnh xem trước.', { status: 500 });
  }
}
'use client';

import { useEffect, useRef, useState, Suspense } from 'react';
import Image from 'next/image';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Sparkles, ContactShadows } from '@react-three/drei';
import gsap from 'gsap';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500;1,600;1,700&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Quicksand:wght@300;400;500;600;700&display=swap');
  
  @font-face {
    font-family: 'BHN TAN GRANDEUR';
    src: url('/fonts/BHN TAN - GRANDEUR.otf') format('opentype');
    font-weight: normal;
    font-style: normal;
    font-display: swap;
  }
  
  :root {
    --ceramic-cream: #FDFBF7;
    --ceramic-dark: #F4EFE6;
    --terracotta: #B56543;
    --burnt-orange: #D45D3B;
    --sage-green: #738A7C;
    --clay-brown: #5D4E3C;
    --gold: #D6AA5F;
  }
  
  body {
    background-color: var(--ceramic-cream);
    color: var(--clay-brown);
    font-family: 'Quicksand', sans-serif;
    overflow: hidden;
    height: 100vh;
    width: 100vw;
  }
  
  .font-display {
    font-family: 'Cormorant Garamond', serif;
  }

  .font-grandeur {
    font-family: 'BHN TAN GRANDEUR', 'Cormorant Garamond', serif;
  }
  
  .glass-card {
    background: rgba(253, 251, 247, 0.75);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1px solid rgba(255, 255, 255, 0.6);
    box-shadow: 0 20px 50px rgba(93, 78, 60, 0.08);
  }
  
  .ceramic-texture-overlay {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 99;
    opacity: 0.045;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
    mix-blend-mode: multiply;
  }

  .sound-bar {
    display: inline-block;
    width: 3px;
    height: 100%;
    background-color: var(--terracotta);
    animation: bounceSound 1s ease-in-out infinite alternate;
  }

  @keyframes bounceSound {
    0% { height: 20%; }
    100% { height: 100%; }
  }
`;

function OptimizedSparkles() {
  return (
    <>
      <Sparkles
        count={40}
        scale={8}
        size={1.5}
        speed={0.1}
        opacity={0.4}
        color="#F5F0E8"
      />
      <Sparkles
        count={15}
        scale={6}
        size={1.0}
        speed={0.15}
        opacity={0.3}
        color="#B8D4D8"
      />
    </>
  );
}

function ProceduralVase({ vaseRef, materialRef }) {
  const patternTexture = (() => {
    if (typeof window === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0.0, '#FFFDF9');
    gradient.addColorStop(0.3, '#F5ECE1');
    gradient.addColorStop(0.7, '#D7C4B7');
    gradient.addColorStop(1.0, '#B5A296');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#738A7C';
    ctx.lineWidth = 2;

    const borderY = [60, 140, 220, 300, 380, 460];
    borderY.forEach((y) => {
      ctx.beginPath();
      ctx.setLineDash([15, 10]);
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    });

    for (let x = 50; x < canvas.width; x += 102) {
      for (let y = 100; y < 450; y += 160) {
        ctx.fillStyle = '#D6AA5F';
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#B56543';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, 18, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.repeat.set(3, 1);
    return texture;
  })();

  const points = (() => {
    const pts = [];
    const segments = 100;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const y = (t - 0.5) * 5.4;
      let r = 0.3;

      if (t < 0.08) {
        r = 0.45 + (0.08 - t) * 0.8;
      } else if (t < 0.45) {
        const n = (t - 0.08) / 0.37;
        r = 0.39 + Math.sin(n * Math.PI) * 0.65;
      } else if (t < 0.82) {
        const n = (t - 0.45) / 0.37;
        const startR = 0.39;
        const endR = 0.22;
        r = startR - (startR - endR) * Math.sin(n * Math.PI / 2);
      } else {
        const n = (t - 0.82) / 0.18;
        r = 0.22 + Math.pow(n, 2.0) * 0.32;
      }
      pts.push(new THREE.Vector2(r, y));
    }
    return pts;
  })();

  return (
    <group ref={vaseRef} position={[0, -0.1, 0]}>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[points, 64]} />
        <meshPhysicalMaterial
          ref={materialRef}
          color="#B56543"
          map={patternTexture}
          roughness={0.9}
          metalness={0.0}
          clearcoat={0.0}
          side={THREE.DoubleSide}
          onBeforeCompile={(shader) => {
            shader.uniforms.uTransition = { value: 0 };
            materialRef.current.userData.shader = shader;
            shader.fragmentShader = 'uniform float uTransition;\n' + shader.fragmentShader;
            shader.fragmentShader = shader.fragmentShader.replace(
              '#include <map_fragment>',
              `
              #include <map_fragment>
              vec3 clayColor = vec3(0.71, 0.40, 0.26);
              diffuseColor.rgb = mix(clayColor, diffuseColor.rgb, uTransition);
              `
            );
          }}
        />
      </mesh>
    </group>
  );
}

function SceneController() {
  const { camera } = useThree();
  const vaseRef = useRef();
  const materialRef = useRef();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    camera.position.set(0, 0.5, 7);
    const transitionVal = { progress: 0 };
    const tl = gsap.timeline();
    
    tl.to(camera.position, { x: isMobile ? 0 : -0.8, y: 0.2, z: isMobile ? 5.2 : 3.8, duration: 2.2, ease: "power2.out" }, 0)
      .to(vaseRef.current.rotation, { y: Math.PI * 2.2, duration: 2.5, ease: "power2.out" }, 0)
      .to(materialRef.current.color, { r: 1, g: 1, b: 1, duration: 2 }, 0.5)
      .to(materialRef.current, {
        roughness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        metalness: 0.02,
        duration: 2
      }, 0.5)
      .to(transitionVal, {
        progress: 1.0,
        duration: 2,
        onUpdate: () => {
          if (materialRef.current?.userData?.shader) {
            materialRef.current.userData.shader.uniforms.uTransition.value = transitionVal.progress;
          }
        }
      }, 0.5);

    return () => tl.kill();
  }, [camera, isMobile]);

  useFrame((state) => {
    if (vaseRef.current) {
      vaseRef.current.position.y = -0.1 + Math.sin(state.clock.elapsedTime * 0.8) * 0.08;
      vaseRef.current.rotation.y += 0.0015;
    }
  });

  return (
    <>
      <ambientLight intensity={1.5} color="#FFFBF7" />
      <directionalLight position={[12, 10, 5]} intensity={2.5} color="#FFFFFF" castShadow />
      <directionalLight position={[-12, 4, -4]} intensity={0.8} color="#FFE6D0" />
      <pointLight position={[0, 5, 3]} intensity={1.0} color="#FFFFFF" />

      <fog attach="fog" args={['#FDFBF7', 4, 15]} />

      <OptimizedSparkles />

      <Float speed={1.0} rotationIntensity={0.08} floatIntensity={0.15}>
        <ProceduralVase vaseRef={vaseRef} materialRef={materialRef} />
      </Float>

      <ContactShadows
        position={[0, -2.4, 0]}
        opacity={0.18}
        scale={6}
        blur={3}
        far={5}
        color="#5D4E3C"
        frames={1}
      />
    </>
  );
}

export default function KeyvisualPage() {
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [isMuted, setIsMuted] = useState(true);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://hon-gom.vercel.app';
  const iframeRef = useRef(null);

  useEffect(() => {
    // Sử dụng API QR Code cộng đồng ổn định, xuất ra mã QR tiệp màu với thiết kế
    setQrCodeUrl(`https://api.qrserver.com/v1/create-qr-code/?size=300x300&color=5D4E3C&bgcolor=FDFBF7&data=${encodeURIComponent(siteUrl)}`);
  }, [siteUrl]);

  useEffect(() => {
    const styleId = 'keyvisual-styles-single-final';
    if (!document.getElementById(styleId)) {
      const styleEl = document.createElement('style');
      styleEl.id = styleId;
      styleEl.textContent = styles;
      document.head.appendChild(styleEl);
    }

    // Hiệu ứng xuất hiện mượt mà khi load trang
    gsap.fromTo("#editorial-content", 
      { opacity: 0, x: -40 },
      { opacity: 1, x: 0, duration: 1.5, ease: "power2.out", delay: 0.2 }
    );

    gsap.fromTo("#qr-card-container", 
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 1.5, ease: "power2.out", delay: 0.4 }
    );

    // Bắt đầu lắng nghe tương tác đầu tiên để kích hoạt nhạc tự động
    const handleFirstInteraction = () => {
      if (iframeRef.current) {
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func: 'unMute', args: [] }),
          '*'
        );
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
          '*'
        );
        setIsMuted(false);
      }
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };

    window.addEventListener('click', handleFirstInteraction);
    window.addEventListener('touchstart', handleFirstInteraction);

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };
  }, []);

  const toggleSound = () => {
    if (!iframeRef.current) return;
    const player = iframeRef.current;
    const command = isMuted ? 'unMute' : 'mute';
    player.contentWindow.postMessage(
      JSON.stringify({ event: 'command', func: command, args: [] }),
      '*'
    );
    setIsMuted(!isMuted);
  };

  return (
    <div className="relative w-full h-screen bg-[#FDFBF7] overflow-hidden flex flex-col justify-between">
      <div className="ceramic-texture-overlay" />

      {/* BACKGROUND 3D CANVAS - Đặt chế độ không chặn thao tác click chuột của nút âm thanh và nút QR */}
      <div className="absolute inset-0 z-0 w-full h-full pointer-events-none">
        <Canvas shadows dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
          <Suspense fallback={null}>
            <SceneController />
          </Suspense>
        </Canvas>
      </div>

      {/* YouTube Iframe Audio Player */}
      <iframe
        ref={iframeRef}
        src="https://www.youtube.com/embed/5qap5aO4i9A?enablejsapi=1&autoplay=1&mute=1&controls=0&loop=1&playlist=5qap5aO4i9A"
        title="Background Music"
        allow="autoplay"
        className="hidden"
        style={{ position: 'absolute', width: 1, height: 1, pointerEvents: 'none', opacity: 0 }}
      />

      {/* HEADER */}
      <header className="relative z-10 w-full flex items-center justify-between px-6 pt-8 md:px-16 lg:px-24">
        <div className="w-32 md:w-44">
          <Image 
            src="/images/logo-csl-uef.png" 
            alt="Logo UEF - CSL" 
            width={250} 
            height={80} 
            className="w-full h-auto object-contain brightness-95" 
          />
        </div>
        <div className="text-right text-xs md:text-sm font-semibold tracking-widest text-[#B56543] uppercase">
          Art Exhibition 2026
        </div>
      </header>

      {/* MAIN KEYVISUAL GRID */}
      <main className="relative z-10 w-full px-6 md:px-16 lg:px-24 my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-6 items-center">
          
          {/* Left Block: Description */}
          <div id="editorial-content" className="lg:col-span-6 space-y-6 text-left max-w-xl opacity-0">
            <div className="space-y-1">
              <span className="text-xs md:text-sm font-bold tracking-widest text-[#738A7C] uppercase bg-[#738A7C]/10 px-3 py-1.5 rounded-full inline-block">
                Triển lãm nghệ thuật
              </span>
              <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter text-[#5D4E3C] leading-none">
                HỒN <span className="font-display italic font-light text-[#B56543]">Gốm</span>
              </h1>
            </div>
            
            <p className="text-sm md:text-base leading-relaxed text-[#786955] font-light">
              Nơi di sản văn hoá tìm thấy nhịp đập hiện đại. Trải nghiệm hành trình của đất nung qua ngọn lửa lớn để tôn vinh và bộc lộ những góc cạnh cá tính khác biệt nhất trong tâm hồn.
            </p>

            <div className="pt-2 flex items-center gap-3 text-xs md:text-sm text-[#738A7C] font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-[#738A7C]" />
              Sự kiện mở cửa tự do đón tiếp khách tham quan
            </div>
          </div>

          {/* Right Block: QR Code Card */}
          <div id="qr-card-container" className="lg:col-span-6 flex justify-center lg:justify-end opacity-0">
            <div className="glass-card rounded-[32px] p-6 md:p-8 text-center max-w-xs md:max-w-sm w-full relative group transition-all duration-500 hover:scale-[1.02]">
              
              {/* Corner Flourishes */}
              <div className="absolute top-4 left-4 w-10 h-10 border-l border-t border-[#B56543]/40 rounded-tl-xl transition-all group-hover:w-14 group-hover:h-14" />
              <div className="absolute top-4 right-4 w-10 h-10 border-r border-t border-[#B56543]/40 rounded-tr-xl transition-all group-hover:w-14 group-hover:h-14" />
              <div className="absolute bottom-4 left-4 w-10 h-10 border-l border-b border-[#B56543]/40 rounded-bl-xl transition-all group-hover:w-14 group-hover:h-14" />
              <div className="absolute bottom-4 right-4 w-10 h-10 border-r border-b border-[#B56543]/40 rounded-br-xl transition-all group-hover:w-14 group-hover:h-14" />

              <div className="space-y-1 relative z-10">
                <h3 className="text-xl md:text-2xl font-bold tracking-tight text-[#5D4E3C]">
                  LỜI MỜI DANH DỰ
                </h3>
                <p className="text-xs text-[#8B6B4F]/80 tracking-wide">
                  Quét mã để nhận thiệp điện tử
                </p>
              </div>

              {/* QR Image Frame */}
              <div className="my-6 mx-auto w-44 h-44 md:w-52 md:h-52 bg-[#FDFBF7]/90 rounded-2xl p-3 shadow-inner border-2 border-[#B56543]/20 relative z-10">
                {qrCodeUrl ? (
                  <Image 
                    src={qrCodeUrl}
                    alt="QR Code"
                    width={256}
                    height={256}
                    className="w-full h-full object-contain"
                    unoptimized
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="w-10 h-10 border-4 border-[#B56543] border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
              </div>

              {/* URL */}
              <p className="text-xs text-[#9A8B7A] mt-2 font-sans-modern truncate max-w-full px-2 relative z-10">
                {siteUrl}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Area: Event Info & Sound Control */}
        <div className="w-full flex flex-col md:flex-row items-center justify-between gap-4 mt-auto">
          
          {/* Left: Interactive Sound Controller */}
          <button 
            onClick={toggleSound}
            className="flex items-center gap-3 bg-[#5D4E3C]/5 hover:bg-[#5D4E3C]/10 border border-[#5D4E3C]/20 px-5 py-2.5 rounded-full transition-all duration-300"
          >
            <div className="flex items-end gap-1 h-4">
              <span className={`sound-bar ${isMuted ? 'paused' : ''}`} style={{ animationDelay: '0.1s', animationPlayState: isMuted ? 'paused' : 'running' }} />
              <span className="sound-bar" style={{ animationDelay: '0.3s', animationDuration: '0.8s', animationPlayState: isMuted ? 'paused' : 'running' }} />
              <span className="sound-bar" style={{ animationDuration: '1.2s', animationDelay: '0.1s' }} />
            </div>
            <span className="text-xs md:text-sm font-semibold text-[#5D4E3C]">
              {isMuted ? 'Bật âm thanh triển lãm' : 'Tắt âm thanh'}
            </span>
          </button>

          {/* Right: Metadata */}
          <div className="glass-card rounded-2xl px-6 py-3">
            <p className="text-xs md:text-sm font-semibold text-[#5D4E3C]">
              🕕 18:00 • 📅 03/07/2026 • 📍 Tầng 4, UEF
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
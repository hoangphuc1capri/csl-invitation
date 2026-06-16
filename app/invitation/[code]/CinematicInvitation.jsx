'use client';

import React, { useEffect, useRef, useMemo, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Sparkles, ContactShadows } from '@react-three/drei';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import CountdownTimer from './CountdownTimer';
import RSVPForm from './RSVPForm';
import ShareSectionWrapper from './ShareSectionWrapper';
import CopyLinkButton from './CopyLinkButton';
import { Calendar, MapPin, Share2, CheckCircle2, Shirt } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

// Tiện ích gộp class Tailwind an toàn
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Global styles phục vụ thiết kế tinh bản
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
    --ceramic-cream: #F7F3ED;
    --ceramic-warm: #FDFBF7;
    --terracotta: #B56543;
    --burnt-orange: #D45D3B;
    --sage-green: #738A7C;
    --clay-brown: #8B6B4F;
    --warm-gray: #9A8B7A;
    --paper-texture: url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
  }
  
  body {
    background-color: var(--ceramic-cream);
    color: #5D4E3C;
    font-family: 'Quicksand', sans-serif;
    overflow-x: hidden;
  }

  h1, h2, h3, h4, .font-display {
    font-family: 'Quicksand', sans-serif;
  }

  h1#text-hon, h1#text-gom {
    font-family: 'BHN TAN GRANDEUR', serif;
  }

  .font-sans-modern {
    font-family: 'Quicksand', sans-serif;
  }

  p, span, li, a, button, input, textarea {
    font-family: 'Quicksand', sans-serif;
  }

  .ceramic-texture-overlay {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 10;
    opacity: 0.04;
    background-image: var(--paper-texture);
    mix-blend-mode: multiply;
  }
  
  .glass-card {
    background: rgba(255, 255, 255, 0.7);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.7);
    box-shadow: 0 8px 32px 0 rgba(181, 101, 67, 0.1);
  }

  .ceramic-glow {
    position: relative;
  }
  .ceramic-glow::after {
    content: '';
    position: absolute;
    inset: -1px;
    background: linear-gradient(135deg, rgba(181,101,67,0.3), rgba(115,138,124,0.3));
    z-index: -1;
    filter: blur(10px);
    opacity: 0;
    transition: opacity 0.5s ease;
  }
  .ceramic-glow:hover::after {
    opacity: 1;
  }

  .custom-scrollbar::-webkit-scrollbar {
    width: 4px;
  }
  .custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(181, 101, 67, 0.05);
    border-radius: 10px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(181, 101, 67, 0.25);
    border-radius: 10px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(181, 101, 67, 0.4);
  }
`;

// ==========================================
// HIỆU ỨNG ÁNH SÁNG & PHÂN TỬ (TỐI ƯU HÓA GPU)
// ==========================================

function OptimizedSparkles() {
  return (
    <>
      <Sparkles
        count={80}
        scale={10}
        size={1.8}
        speed={0.12}
        opacity={0.5}
        color="#F5F0E8"
      />
      <Sparkles
        count={30}
        scale={8}
        size={1.2}
        speed={0.2}
        opacity={0.3}
        color="#B8D4D8"
      />
    </>
  );
}

function WaterMist() {
  const meshRef = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (meshRef.current) {
      meshRef.current.rotation.y = t * 0.02;
      meshRef.current.material.opacity = 0.04 + Math.sin(t * 0.5) * 0.01;
    }
  });

  return (
    <group>
      <mesh ref={meshRef} position={[0, -0.5, 0]}>
        <cylinderGeometry args={[4, 4.3, 1.2, 24, 1, true]} />
        <meshBasicMaterial
          color="#A8C5C8"
          transparent
          opacity={0.04}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function FireEmbers() {
  const meshRef = useRef();
  const count = 40;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.2 + Math.random() * 2.5;
      temp.push({
        x: Math.cos(angle) * radius,
        y: Math.random() * 3 - 1,
        z: Math.sin(angle) * radius,
        speed: 0.015 + Math.random() * 0.02,
        offset: Math.random() * Math.PI * 2,
        scale: 0.04 + Math.random() * 0.08
      });
    }
    return temp;
  }, [count]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.elapsedTime;

    particles.forEach((p, i) => {
      p.y += p.speed;
      if (p.y > 2.5) {
        p.y = -1;
        const angle = Math.random() * Math.PI * 2;
        const radius = 1.2 + Math.random() * 2.5;
        p.x = Math.cos(angle) * radius;
        p.z = Math.sin(angle) * radius;
      }

      const wobble = Math.sin(t * 2 + p.offset) * 0.1;
      dummy.position.set(p.x + wobble, p.y, p.z);
      dummy.scale.setScalar(p.scale * (0.8 + Math.sin(t * 3 + p.offset) * 0.2));
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group position={[0, -0.5, 0]}>
      <instancedMesh ref={meshRef} args={[null, null, count]}>
        <octahedronGeometry args={[0.12, 0]} />
        <meshBasicMaterial color="#FF4500" transparent opacity={0.8} />
      </instancedMesh>
    </group>
  );
}

// ==========================================
// THIẾT KẾ MẪU BÌNH GỐM LIỀN KHỐI - MEN OMBRE XANH NGỌC NHẠT & BEIGE SỮA
// ==========================================

function ProceduralVase({ vaseRef, materialRef }) {
  const patternTexture = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // ĐÃ CẬP NHẬT: Dải màu Ombre xanh ngọc nhạt dịu và mượt mà hơn
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0.0, '#F4EFE2'); // Màu kem nhạt/beige sữa mềm mại ở miệng bình
    gradient.addColorStop(0.25, '#ECE0CC'); // Beige cát chuyển tiếp
    gradient.addColorStop(0.50, '#BCE4DB'); // Sắc xanh ngọc nhạt thanh thoát dịu mát
    gradient.addColorStop(0.80, '#96D4C7'); // Ngọc lam pastel thanh tao
    gradient.addColorStop(1.0, '#6BB3A4'); // Màu xanh ngọc nhạt nhẹ nhàng lắng sâu ở đáy

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Cập nhật đường vân họa tiết màu lục ngọc nhạt nhã nhặn
    ctx.strokeStyle = '#32685E';
    ctx.lineWidth = 4;

    const borderY = [40, 120, 190, 270, 360, 450];
    borderY.forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    });

    for (let x = 40; x < canvas.width; x += 100) {
      for (let y = 80; y < 450; y += 150) {
        ctx.fillStyle = '#D6AA5F'; // Vàng nhạt vẽ cánh hoa tinh xảo
        ctx.beginPath();
        ctx.moveTo(x, y - 20);
        ctx.quadraticCurveTo(x + 18, y, x, y + 20);
        ctx.quadraticCurveTo(x - 18, y, x, y - 20);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#F4EFE2';
        ctx.beginPath();
        ctx.arc(x, y + 2, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.repeat.set(3, 1);
    return texture;
  }, []);

  const points = useMemo(() => {
    const pts = [];
    const segments = 80;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const y = (t - 0.5) * 5.2;
      let r = 0.4;

      if (t < 0.15) {
        const n = t / 0.15;
        r = 0.52 - n * 0.08;
      } else if (t < 0.45) {
        const n = (t - 0.15) / 0.3;
        r = 0.44 + Math.sin(n * Math.PI) * 0.42;
      } else if (t < 0.82) {
        const n = (t - 0.45) / 0.37;
        const startR = 0.44;
        const endR = 0.32;
        r = startR - (startR - endR) * Math.sin(n * Math.PI / 2);
      } else {
        const n = (t - 0.82) / 0.18;
        r = 0.32 + Math.pow(n, 2.0) * 0.24;
      }
      pts.push(new THREE.Vector2(r, y));
    }
    return pts;
  }, []);

  return (
    <group ref={vaseRef} position={[0, -0.2, 0]}>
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

// ==========================================
// CAMERA & INTERACTIVE LIGHTING SETUP (WEBGL CONTROL)
// ==========================================

function SceneController() {
  const { camera } = useThree();
  const vaseRef = useRef();
  const materialRef = useRef();
  const [isMobile, setIsMobile] = React.useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    camera.position.set(0, 0, 8);

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: ".scroll-container",
        start: "top top",
        end: "bottom bottom",
        scrub: 1.5,
      }
    });

    const transitionVal = { progress: 0 };

    // ĐIỀU KHIỂN KHÔNG GIAN BẰNG CAMERA - KHÔNG DỊCH CHUYỂN CONTAINER HTML
    // Phân đoạn 1: Hero (Bình gốm ở giữa, dạng đất nung mộc)
    tl.to(camera.position, { x: 0, y: 0.8, z: isMobile ? 5.5 : 4.2, duration: 1 }, 0)
      .to(vaseRef.current.rotation, { y: Math.PI, duration: 1 }, 0)
      .call(() => {
        if (materialRef.current) {
          materialRef.current.roughness = 0.9;
          materialRef.current.clearcoat = 0.0;
          materialRef.current.metalness = 0.0;
          if (materialRef.current.userData && materialRef.current.userData.shader) {
            materialRef.current.userData.shader.uniforms.uTransition.value = 0.0;
          }
        }
      }, null, 0);

    // Phân đoạn 2: Thời gian & Địa điểm (Bình gốm dịch sang trái tối đa - giãn cách xa text)
    tl.to(camera.position, { x: isMobile ? -3.5 : 2.8, y: 0.2, z: isMobile ? 7.5 : 5.0, duration: 1 }, 1)
      .to(vaseRef.current.rotation, { y: Math.PI * 2, duration: 1 }, 1);

    // Phân đoạn 3: Timeline (Bình gốm dịch sang phải tối đa - giãn cách xa text)
    tl.to(camera.position, { x: isMobile ? 3.5 : -2.8, y: 0, z: isMobile ? 7.5 : 5.2, duration: 1.5 }, 2)
      .to(vaseRef.current.rotation, { y: Math.PI * 4, duration: 1.5 }, 2);

    // Quá trình hóa men được lùi trễ hơn (Bắt đầu tại mốc 2.6)
    tl.to(materialRef.current.color, { r: 1, g: 1, b: 1, duration: 1.1 }, 2.6)
      .to(materialRef.current, {
        roughness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        metalness: 0.04,
        duration: 1.1
      }, 2.6)
      .to(transitionVal, {
        progress: 1.0,
        duration: 1.1,
        onUpdate: () => {
          if (
            materialRef.current &&
            materialRef.current.userData &&
            materialRef.current.userData.shader
          ) {
            materialRef.current.userData.shader.uniforms.uTransition.value = transitionVal.progress;
          }
        }
      }, 2.6);

    // Phân đoạn 4: Dresscode (Bình gốm dịch sang trái tối đa - giãn cách xa text)
    tl.to(camera.position, { x: isMobile ? -3.5 : 2.8, y: 0, z: isMobile ? 7.5 : 5.0, duration: 1 }, 3.7)
      .to(vaseRef.current.rotation, { y: Math.PI * 5.5, x: 0, duration: 1 }, 3.7);

    // Phân đoạn 5: Đưa bình gốm về chính giữa 2 thẻ RSVP & Share đầy duyên dáng
    tl.to(camera.position, { x: 0, y: isMobile ? -0.7 : -0.2, z: isMobile ? 6.2 : 5.5, duration: 1.2, ease: "power2.out" }, 4.7)
      .to(vaseRef.current.rotation, { y: Math.PI * 7.5, duration: 1.2, ease: "power2.out" }, 4.7);

    return () => tl.kill();
  }, [camera, isMobile]);

  useFrame((state) => {
    if (vaseRef.current) {
      vaseRef.current.position.y = -0.2 + Math.sin(state.clock.elapsedTime * 1.2) * 0.06;
    }
  });

  return (
    <>
      <ambientLight intensity={1.2} color="#FFFBF7" />
      <directionalLight position={[10, 8, 5]} intensity={2.0} color="#FFFFFF" castShadow />
      <directionalLight position={[-10, 2, -2]} intensity={0.6} color="#FFE6D0" />
      <pointLight position={[0, 4, 2]} intensity={0.8} color="#FFFFFF" />

      <fog attach="fog" args={['#F7F3ED', 6, 18]} />

      <OptimizedSparkles />
      <WaterMist />
      <FireEmbers />

      <Float speed={1.2} rotationIntensity={0.12} floatIntensity={0.25}>
        <ProceduralVase vaseRef={vaseRef} materialRef={materialRef} />
      </Float>

      <ContactShadows
        position={[0, -2.5, 0]}
        opacity={0.15}
        scale={8}
        blur={2.5}
        far={4}
        color="#8B6B4F"
        frames={1}
      />
    </>
  );
}

// ==========================================
// CLUB REGISTRATION FORM
// ==========================================

function ClubRegisterForm({ clubCode }) {
  const [name, setName] = React.useState('');
  const [team, setTeam] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [done, setDone] = React.useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !team.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/guest/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clubCode, name: name.trim(), team: team.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setDone(true);
      } else {
        setError(data.error || 'Có lỗi xảy ra.');
      }
    } catch {
      setError('Không thể kết nối. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="text-center py-8 space-y-4">
        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto" style={{ background: 'rgba(115,138,124,0.15)' }}>
          <CheckCircle2 className="w-7 h-7" style={{ color: '#738A7C' }} />
        </div>
        <p className="text-xl font-bold" style={{ color: '#5D4E3C' }}>Cảm ơn bạn!</p>
        <p className="text-sm leading-relaxed" style={{ color: '#8B6B4F' }}>
          Thông tin của bạn đã được ghi nhận.<br />
          Hẹn gặp tại Hồn Gốm.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#9A8B7A' }}>
          Họ và tên *
        </label>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="VD: Nguyễn Văn An"
          required
          className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none transition-all"
          style={{ background: 'rgba(247,243,237,0.6)', border: '1px solid rgba(181,101,67,0.25)', color: '#5D4E3C' }}
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#9A8B7A' }}>
        MSSV / Mã CBGVNV *
        </label>
        <input
          type="text"
          value={team}
          onChange={e => setTeam(e.target.value)}
          placeholder="VD: 225052366"
          required
          className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none transition-all"
          style={{ background: 'rgba(247,243,237,0.6)', border: '1px solid rgba(181,101,67,0.25)', color: '#5D4E3C' }}
        />
      </div>
      {error && (
        <p className="text-sm text-center py-2 px-3 rounded-lg" style={{ color: '#D45D3B', background: 'rgba(212,93,59,0.08)' }}>
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={loading || !name.trim() || !team.trim()}
        className="w-full py-3 rounded-xl font-semibold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ background: '#B56543' }}
      >
        {loading ? 'Đang gửi...' : 'Xác nhận thông tin'}
      </button>
    </form>
  );
}

// ==========================================
// MAIN INVITATION CONTENT
// ==========================================

function InvitationContent({ guest }) {
  const searchParams = useSearchParams();
  const nameQuery = searchParams.get('to') || searchParams.get('name');

  const getDisplayInfo = () => {
    const isClub = guest?.code?.startsWith('clb-') || !!guest?.originalClubCode;
    if (!isClub) {
      return {
        name: nameQuery || guest?.name || "Quý Khách",
        subtitle: guest?.company || ""
      };
    }
    return {
      name: guest.clubName || guest.name,
      subtitle: guest.team || null
    };
  };

  const displayInfo = getDisplayInfo();
  const containerRef = useRef(null);

  useEffect(() => {
    const styleId = 'ceramic-invitation-styles';
    if (!document.getElementById(styleId)) {
      const styleEl = document.createElement('style');
      styleEl.id = styleId;
      styleEl.textContent = styles;
      document.head.appendChild(styleEl);
    }

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    const mm = gsap.matchMedia();

    mm.add({
      isDesktop: "(min-width: 768px)",
      isMobile: "(max-width: 767px)"
    }, (context) => {
      let { isDesktop, isMobile } = context.conditions;

      gsap.set("#persistent-vase-container", { opacity: 0 });
      gsap.set("#invite-card", { y: 50, opacity: 0 });
      gsap.set("#slogan", { opacity: 1, y: 0 });
      gsap.set("#logo-section", { opacity: 1, y: 0 });

      // ---- SECTION 1: HERO PIN ----
      const tlHero = gsap.timeline({
        scrollTrigger: {
          trigger: "#section-1",
          start: "top top",
          end: "+=100%",
          pin: true,
          scrub: 1,
        }
      });

      tlHero
        .to("#logo-section", { y: -100, opacity: 0, duration: 0.8, ease: "power1.inOut" }, 0)
        .to("#text-hon", { x: isMobile ? -50 : -120, y: -50, duration: 1, ease: "power1.inOut" }, 0)
        .to("#text-gom", { x: isMobile ? 50 : 120, y: -50, duration: 1, ease: "power1.inOut" }, 0)
        .to("#persistent-vase-container", { opacity: 1, duration: 1, ease: "power2.out" }, 0.2)
        .to("#slogan", { opacity: 0, y: -20, duration: 0.5 }, 0.3)
        .to("#invite-card", { y: 0, opacity: 1, duration: 0.8, ease: "power2.out" }, 0.5);
    });

    return () => {
      lenis.destroy();
      gsap.ticker.remove(lenis.raf);
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  const timelineData = [
    { time: '18:00', title: 'Đón khách - Tham quan Triển lãm Gốm' },
    { time: '18:30', title: 'Văn nghệ - Giới thiệu chương trình' },
    { time: '18:45', title: 'Kịch báo cáo sân khấu hóa' },
    { time: '19:20', title: 'Nhìn lại hành trình 01 năm của TT.KNCĐ' },
    { time: '19:25', title: 'Phát biểu của Lãnh đạo' },
    { time: '19:30', title: 'Tri ân Đối tác cộng đồng' },
    { time: '19:35', title: 'Tri ân Giảng viên' },
    { time: '19:45', title: 'Tri ân Cựu sinh viên' },
    { time: '19:50', title: 'Trao Giấy chứng nhận môn học Service-Learning' },
    { time: '20:00', title: 'Tuyên dương Dự án tiêu biểu' },
    { time: '20:15', title: 'Tuyên dương Sinh viên tích cực, Sinh viên tiêu biểu, Thủ lĩnh kiên định' },
    { time: '20:30', title: 'Bế mạc, chụp ảnh' }
  ];

  return (
    <div className="relative w-full bg-[#F7F3ED] overflow-hidden scroll-container" ref={containerRef}>
      <div className="ceramic-texture-overlay" />

      {/* DYNAMIC STORYTELLING 3D WEBGL VASE */}
      <div id="persistent-vase-container" className="fixed inset-0 z-0 pointer-events-none w-full h-full">
        <Canvas shadows dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
          <Suspense fallback={null}>
            <SceneController />
          </Suspense>
        </Canvas>
      </div>

      {/* ==========================================
          SECTION 1: HERO & PERSONALIZED INVITE
      ========================================== */}
      <section id="section-1" className="min-h-screen w-full flex flex-col items-center justify-center relative z-10 px-4">
        
        {/* Logo & Năm học */}
        <div id="logo-section" className="flex flex-col items-center mb-6 z-30">
          <div className="w-62 md:w-80 h-auto mb-3">
            <Image src="/images/logo-csl-uef.png" alt="Logo UEF - CSL" width={500} height={500} className="w-full h-auto object-contain" />
          </div>
          <div className="text-xs md:text-sm font-semibold tracking-widest text-[#B56543] uppercase font-sans-modern text-center leading-relaxed max-w-xs space-y-1">
            <p>Tổng kết và vinh danh</p>
            <p>các hoạt động kết nối cộng đồng</p>
            <p>năm học 2025 - 2026</p>
          </div>
        </div>

        <div className="relative flex items-center justify-center z-30 mb-12 gap-6 md:gap-12">
          <h1 id="text-hon" className="text-6xl md:text-9xl lg:text-[12rem] font-bold tracking-tighter drop-shadow-md text-[#B56543]">HỒN</h1>
          <h1 id="text-gom" className="text-6xl md:text-9xl lg:text-[12rem] font-bold tracking-tighter drop-shadow-md text-[#8B6B4F]">GỐM</h1>
        </div>

        <div id="slogan" className="flex flex-col items-center text-center mt-1S gap-1">
          <p className="text-2xl md:text-3xl lg:text-4xl font-light tracking-[0.1em] text-[#8B6B4F] leading-loose italic uppercase">
            ĐỊNH HÌNH BẢN SẮC
          </p>
          <p className="text-2xl md:text-3xl lg:text-4xl font-light tracking-[0.1em] text-[#8B6B4F] leading-loose italic uppercase">
            TÔI LUYỆN CHẤT RIÊNG
          </p>
        </div>

        <div id="invite-card" className="absolute bottom-12 md:bottom-24 w-full max-w-md px-4 z-30">
          <div className="glass-card rounded-2xl p-6 md:p-8 text-center border-t border-[#B56543]/20 shadow-xl shadow-[#B56543]/10">
            <p className="text-[10px] md:text-xs uppercase tracking-[0.3em] text-[#9A8B7A] font-semibold mb-4 font-sans-modern">
              Trân Trọng Kính Mời
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#5D4E3C] mb-2">{displayInfo.name}</h2>
            <div className="w-12 h-px bg-gradient-to-r from-transparent via-[#B56543] to-transparent mx-auto my-3" />
            <p className="text-sm text-[#8B6B4F] font-medium italic">
              {displayInfo.subtitle || (guest?.code?.startsWith('clb-') ? 'CLB / Team' : guest?.company || "")}
            </p>
          </div>
        </div>

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce opacity-70 z-10">
          <div className="w-[2px] h-10 bg-[#B56543]" />
          <p className="text-sm md:text-base uppercase tracking-widest text-[#B56543] font-semibold font-sans-modern">Cuộn xuống</p>
        </div>
      </section>

      {/* ==========================================
          SECTION 2: THỜI GIAN & ĐỊA ĐIỂM (PHẦN 1)
      ========================================== */}
      <section id="section-2" className="min-h-screen w-full flex items-center justify-center relative z-10 px-6 py-12 md:py-24">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-20 right-10 w-64 h-64 bg-[#B56543]/5 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-10 w-96 h-96 bg-[#738A7C]/5 rounded-full blur-3xl" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 max-w-6xl w-full items-center">
          {/* Trái: Chừa khoảng trống căn chỉnh cho bình gốm trên Desktop */}
          <div className="hidden md:block min-h-[500px] pointer-events-none" />

          {/* Phải: Thông tin Thời gian, Địa điểm & Bản đồ */}
          <div className="flex flex-col space-y-6 z-30 justify-center min-h-[50vh] md:min-h-[500px]">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#B56543] mb-2 font-sans-modern font-semibold">Phần 1: Thời gian & Địa điểm</p>
              <h2 className="text-4xl md:text-5xl font-bold text-[#5D4E3C] mb-4">Hành Trình Gặp Gỡ</h2>
              <p className="text-base text-[#8B6B4F] leading-relaxed">
                Nơi những câu chuyện gốm được kể lại bằng tất cả niềm kính trọng và lòng say mê. Chúng tôi rất vinh hạnh được đón tiếp bạn tại không gian văn hóa đầy ấm cúng này.
              </p>
            </div>

            {/* Bố cục Thời gian & Countdown */}
            <div className="grid grid-cols-1 gap-4">
              <div className="glass-card rounded-2xl p-5 shadow-sm border border-[#B56543]/10">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#B56543]/10 flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5 text-[#B56543]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-[#5D4E3C] text-base">Thời Gian</h4>
                    <p className="text-sm text-[#8B6B4F] mt-1 font-semibold">18:00 • Thứ Sáu, Ngày 03 Tháng 07 Năm 2026</p>
                  </div>
                </div>
                <div className="mt-5 pt-4 border-t border-[#B56543]/10">
                  <CountdownTimer targetDate="2026-07-03T18:00:00" />
                </div>
              </div>

              {/* Bố cục Địa điểm & Bản đồ nhúng */}
              <div className="glass-card rounded-2xl p-5 shadow-sm border border-[#738A7C]/10 flex flex-col bg-white/50">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#738A7C]/10 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-[#738A7C]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-[#5D4E3C] text-base">Địa Điểm</h4>
                    <p className="text-sm text-[#8B6B4F] mt-1 leading-snug">
                      Tầng 4, Đại học Kinh tế - Tài chính TP.HCM (UEF) <br />
                      <span className="text-xs text-[#9A8B7A] font-sans-modern font-semibold">
                        Cơ sở 161 Điện Biên Phủ, Phường Gia Định, TPHCM
                      </span>
                    </p>
                  </div>
                </div>

                <div className="w-full h-44 rounded-xl overflow-hidden shadow-inner border border-white/40">
                  <iframe
                    src="https://maps.google.com/maps?q=161%20%C4%90i%E1%BB%87n%20Bi%C3%AAn%20Ph%E1%BB%A7,%20Ph%C6%B0%E1%BB%9Dng%20Gia%20%C4%90%E1%BB%8Bnh,%20TPHCM&t=&z=16&ie=UTF8&iwloc=&output=embed"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          SECTION 3: TIMELINE CHƯƠNG TRÌNH (PHẦN 2)
      ========================================== */}
      <section id="section-3" className="min-h-screen w-full flex items-center justify-center relative z-10 px-6 py-12 md:py-24">
        {/* Điểm neo chuyển màu gốm sang men ngọc ombre trên Scroll */}
        <div id="timeline-anchor" className="absolute top-0 left-0 w-1 h-1 pointer-events-none" />

        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr] gap-8 md:gap-12 max-w-7xl w-full items-center">
          {/* Trái: Thiết kế Timeline chương trình */}
          <div className="flex flex-col space-y-6 z-30 justify-center min-h-[50vh]">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#B56543] mb-2 font-sans-modern font-semibold">Phần 2: Khung Sự Kiện</p>
              <h2 className="text-4xl md:text-5xl font-bold text-[#5D4E3C] mb-4">Timeline Chương Trình</h2>
              <p className="text-base text-[#8B6B4F] leading-relaxed">
                Từng mốc thời gian là sự chắt chiu của tâm huyết, dẫn dắt hành trình cảm xúc trọn vẹn từ mở đầu hân hoan tới đọng lại tri ân sâu sắc.
              </p>
            </div>

            {/* Timeline dạng dòng thời gian đẹp mắt với hiệu ứng */}
            <div className="relative">
              {/* Đường kẻ dọc chính - gradient mờ */}
              <div className="absolute left-1/2 top-0 bottom-0 w-[3px] bg-gradient-to-b from-[#B56543] via-[#8B6B4F] to-[#B56543] -translate-x-1/2 opacity-30 hidden md:block" />
              
              {/* Đường kẻ dọc mobile - bên trái */}
              <div className="absolute left-4 top-0 bottom-0 w-[2px] bg-gradient-to-b from-[#B56543] via-[#8B6B4F] to-[#B56543] md:hidden" />

              <div className="flex flex-col gap-4 md:gap-6">
                {timelineData.map((item, index) => (
                  <div 
                    key={index} 
                    className="timeline-item relative"
                    style={{ animationDelay: `${index * 150}ms` }}
                  >
                    {/* Desktop: Layout ngang với đường nối */}
                    <div className="hidden md:grid md:grid-cols-[1fr_auto_1fr] md:gap-6 md:items-center">
                      {/* Bên trái - nội dung (hoặc trống nếu là item bên phải) */}
                      <div className={`${index % 2 === 0 ? 'text-right' : 'invisible'}`}>
                        <div className="inline-block bg-white/80 backdrop-blur-md rounded-2xl p-5 shadow-lg border border-[#B56543]/10 hover:shadow-xl hover:border-[#B56543]/30 transition-all duration-300 hover:-translate-y-1">
                          <p className="text-2xl font-bold text-[#B56543] font-mono tabular-nums mb-1">{item.time}</p>
                          <p className="text-base text-[#5D4E3C] font-medium">{item.title}</p>
                        </div>
                      </div>
                      
                      {/* Trung tâm - chấm tròn */}
                      <div className="relative flex items-center justify-center z-10">
                        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#B56543] to-[#8B6B4F] shadow-lg border-4 border-[#F7F3ED]" />
                        {/* Đường nối ngang */}
                        {index < timelineData.length - 1 && (
                          <div className="absolute top-1/2 left-full w-full h-[2px] bg-gradient-to-r from-[#B56543]/50 to-transparent" />
                        )}
                      </div>
                      
                      {/* Bên phải - nội dung (hoặc trống nếu là item bên trái) */}
                      <div className={`${index % 2 === 1 ? 'text-left' : 'invisible'}`}>
                        <div className="inline-block bg-white/80 backdrop-blur-md rounded-2xl p-5 shadow-lg border border-[#B56543]/10 hover:shadow-xl hover:border-[#B56543]/30 transition-all duration-300 hover:-translate-y-1">
                          <p className="text-2xl font-bold text-[#B56543] font-mono tabular-nums mb-1">{item.time}</p>
                          <p className="text-base text-[#5D4E3C] font-medium">{item.title}</p>
                        </div>
                      </div>
                    </div>

                    {/* Mobile: Layout dọc bên trái */}
                    <div className="md:hidden relative pl-12">
                      {/* Chấm tròn bên trái */}
                      <div className="absolute left-0 top-5 w-5 h-5 rounded-full bg-gradient-to-br from-[#B56543] to-[#8B6B4F] shadow-lg border-4 border-[#F7F3ED]" />
                      
                      {/* Card nội dung */}
                      <div className="bg-white/90 backdrop-blur-md rounded-2xl p-4 shadow-lg border border-[#B56543]/15 hover:shadow-xl hover:border-[#B56543]/40 transition-all duration-300 hover:-translate-y-1">
                        <div className="flex items-baseline gap-3">
                          <p className="text-xl font-bold text-[#B56543] font-mono tabular-nums">{item.time}</p>
                          <p className="text-sm text-[#5D4E3C] font-medium">{item.title}</p>
                        </div>
                      </div>
                      
                      {/* Đường nối dọc */}
                      {index < timelineData.length - 1 && (
                        <div className="absolute left-[10px] top-16 bottom-[-2rem] w-[2px] bg-gradient-to-b from-[#B56543]/60 to-[#B56543]/10" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <style jsx>{`
              .timeline-item {
                opacity: 0;
                transform: translateY(30px);
                animation: timelineFadeIn 0.6s ease-out forwards;
              }
              @keyframes timelineFadeIn {
                to {
                  opacity: 1;
                  transform: translateY(0);
                }
              }
            `}</style>
          </div>

          {/* Phải: Chừa khoảng trống căn chỉnh cho bình gốm trên Desktop */}
          <div className="hidden md:block min-h-[500px] pointer-events-none" />
        </div>
      </section>

      {/* ==========================================
          SECTION 4: QUY ĐỊNH TRANG PHỤC (PHẦN 3)
      ========================================== */}
      <section id="section-4" className="min-h-screen w-full flex items-center justify-center relative z-10 px-6 py-12 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 max-w-6xl w-full items-center">
          {/* Trái: Chừa khoảng trống căn chỉnh cho bình gốm trên Desktop */}
          <div className="hidden md:block min-h-[500px] pointer-events-none" />

          {/* Phải: Nội dung Dresscode & Bản Phác Thảo Silhouette Mô Hình Nam/Nữ */}
          <div className="flex flex-col space-y-6 z-30 justify-center min-h-[50vh] md:min-h-[500px]">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#738A7C] mb-2 font-sans-modern font-semibold">Phần 3: Quy định trang phục</p>
              <h2 className="text-4xl md:text-5xl font-bold text-[#5D4E3C] mb-4">Dresscode Sự Kiện</h2>
              <p className="text-base text-[#8B6B4F] leading-relaxed">
                Để tôn vinh không khí trang trọng và gìn giữ nét đẹp truyền thống mộc mạc, ban tổ chức khuyến khích Quý khách lựa chọn trang phục theo mô hình phác thảo gợi ý:
              </p>
            </div>

            {/* Thẻ mô hình nam nữ thiết kế phác thảo Áo Dài truyền thống Việt Nam chân thực */}
            <div className="grid grid-cols-2 gap-4">

              {/* Mô hình Quý Cô Áo Dài (Ladies Model) */}
              <div className="glass-card rounded-2xl overflow-hidden shadow-sm flex flex-col border border-[#8F5E44]/20 hover:-translate-y-1 transition-transform duration-300">
                <div className="h-48 md:h-56 bg-[#E8DFD0] relative flex items-center justify-center overflow-hidden">
                  <div className="absolute w-36 h-36 rounded-full bg-[#8F5E44]/10 -bottom-10" />

                  <div className="w-24 h-40 z-10 relative mt-4">
                    <svg viewBox="0 0 100 150" className="w-full h-full drop-shadow">
                      {/* Pants (Quần lụa ống rộng) */}
                      <path d="M42,75 L32,138 H44 L45,75 Z" fill="#C4B59D" opacity="0.8" />
                      <path d="M46,75 L46,138 H58 L48,75 Z" fill="#C4B59D" opacity="0.8" />

                      {/* Back Flap (Tà sau) */}
                      <path d="M45,52 L34,136 Q42,138 52,136 L48,52 Z" fill="#8F5E44" opacity="0.9" />

                      {/* Front Flap (Tà trước bay nhẹ mềm mại) */}
                      <path d="M43,32 Q49,30 50,30 Q51,30 57,32 L54,52 Q53,75 62,136 Q50,138 38,136 L46,52 Z" fill="#A67252" />

                      {/* Left Sleeve (Tay áo dài) */}
                      <path d="M43,32 L26,75 Q24,78 26,80 Q28,80 30,76 L44,45 Z" fill="#A67252" />

                      {/* Right Sleeve */}
                      <path d="M57,32 L74,75 Q76,78 74,80 Q72,80 70,76 L56,45 Z" fill="#A67252" />

                      {/* Head and traditional Mấn tròn tóc vấn */}
                      <circle cx="50" cy="20" r="5.5" fill="#8F5E44" />
                      <path d="M42,17 C42,10 58,10 58,17 C58,19 42,19 42,17 Z" fill="#8F5E44" />
                      <path d="M44,17 C44,12 56,12 56,17 C56,18 44,18 44,17 Z" fill="#C4B59D" />

                      {/* Delicate Gold Waist Ribbon */}
                      <path d="M46,52 Q50,55 54,52" stroke="#C4B59D" strokeWidth="1.5" fill="none" />
                    </svg>
                  </div>
                  <span className="absolute bottom-2 left-3 text-[10px] text-[#8B6B4F] font-bold uppercase tracking-wider font-sans-modern">Bản phác thảo Nữ</span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between bg-white/60">
                  <div>
                    <h4 className="text-xs font-bold text-[#5D4E3C] uppercase tracking-wide mb-1">Quý Cô (Ladies)</h4>
                    <p className="text-[11px] text-[#8B6B4F] leading-relaxed font-sans-modern">
                      Khuyến khích <strong>Áo dài truyền thống</strong>, áo dài cách tân thanh nhã hoặc váy đầm dài trang lịch.
                    </p>
                  </div>
                </div>
              </div>

              {/* Mô hình Quý Ông Áo Dài Nam (Gentlemen Model) */}
              <div className="glass-card rounded-2xl overflow-hidden shadow-sm flex flex-col border border-[#8F5E44]/20 hover:-translate-y-1 transition-transform duration-300">
                <div className="h-48 md:h-56 bg-[#E8DFD0] relative flex items-center justify-center overflow-hidden">
                  <div className="absolute w-36 h-36 rounded-full bg-[#8F5E44]/10 -bottom-10" />

                  <div className="w-24 h-40 z-10 relative mt-4">
                    <svg viewBox="0 0 100 150" className="w-full h-full drop-shadow">
                      {/* Pants (Quần tây lịch lãm thẳng thớm) */}
                      <path d="M41,85 L39,138 H46 L47,85 Z" fill="#5D4E3C" />
                      <path d="M53,85 L54,138 H61 L59,85 Z" fill="#5D4E3C" />

                      {/* Robe body (Áo dài nam ngũ thân vạt đứng tôn phom thẳng) */}
                      <path d="M35,32 Q49,29 50,29 Q51,29 65,32 L60,112 Q50,115 40,112 Z" fill="#8F5E44" />

                      {/* Left Sleeve */}
                      <path d="M35,32 L22,74 Q20,77 22,79 Q24,79 26,76 L37,45 Z" fill="#8F5E44" />

                      {/* Right Sleeve */}
                      <path d="M65,32 L78,74 Q80,77 78,79 Q76,79 74,76 L63,45 Z" fill="#8F5E44" />

                      {/* Head & Masculine Mấn (Mấn xếp ngang cho Nam) */}
                      <circle cx="50" cy="19" r="5.5" fill="#5D4E3C" />
                      <path d="M43,15 H57 V18 H43 Z" fill="#8F5E44" />
                      <path d="M43,16.5 H57 V18 H43 Z" fill="#C4B59D" />

                      {/* Diagonal Button line (Hàng khuy cài chéo truyền thống) */}
                      <path d="M50,29 L58,38 L58,112" stroke="#C4B59D" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.9" />
                      <circle cx="50" cy="31" r="1.5" fill="#C4B59D" />
                      <circle cx="54" cy="35" r="1.5" fill="#C4B59D" />
                      <circle cx="58" cy="42" r="1.5" fill="#C4B59D" />
                      <circle cx="58" cy="55" r="1.5" fill="#C4B59D" />
                      <circle cx="58" cy="70" r="1.5" fill="#C4B59D" />
                    </svg>
                  </div>
                  <span className="absolute bottom-2 left-3 text-[10px] text-[#8B6B4F] font-bold uppercase tracking-wider font-sans-modern">Bản phác thảo Nam</span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between bg-white/60">
                  <div>
                    <h4 className="text-xs font-bold text-[#5D4E3C] uppercase tracking-wide mb-1">Quý Ông (Gentlemen)</h4>
                    <p className="text-[11px] text-[#8B6B4F] leading-relaxed font-sans-modern">
                      Khuyến khích <strong>Áo dài nam truyền thống</strong>, âu phục sang trọng hoặc quần tây áo sơ mi chỉnh tề.
                    </p>
                  </div>
                </div>
              </div>

            </div>

            {/* Bảng màu Palette chủ đạo gợi ý */}
            <div className="glass-card rounded-xl p-4 border border-[#A8490D]/10 bg-white/50">
              <p className="text-[10px] uppercase tracking-widest text-[#9A8B7A] font-bold mb-3 font-sans-modern flex items-center gap-2">
                <Shirt className="w-3.5 h-3.5" /> BẢNG MÀU GỢI Ý
              </p>
              
              {/* Nhóm Lửa (Fire) */}
              <div className="mb-3">
                <p className="text-[10px] font-bold text-[#E63928] mb-2">🔥 NHÓM LỬA</p>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full border border-white/50 shadow-sm" style={{ backgroundColor: '#E63928' }} />
                    <span className="text-[10px] text-[#5D4E3C]">Đỏ đậm</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full border border-white/50 shadow-sm" style={{ backgroundColor: '#FF9A62' }} />
                    <span className="text-[10px] text-[#5D4E3C]">Cam san hô</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full border border-white/50 shadow-sm" style={{ backgroundColor: '#FFB6D9' }} />
                    <span className="text-[10px] text-[#5D4E3C]">Hồng phấn</span>
                  </div>
                </div>
              </div>
              
              {/* Nhóm Đất (Earth) */}
              <div className="mb-3">
                <p className="text-[10px] font-bold text-[#A8490D] mb-2">🌍 NHÓM ĐẤT</p>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full border border-white/50 shadow-sm" style={{ backgroundColor: '#A8490D' }} />
                    <span className="text-[10px] text-[#5D4E3C]">Nâu đất/Gạch</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full border border-white/50 shadow-sm" style={{ backgroundColor: '#F6CF56' }} />
                    <span className="text-[10px] text-[#5D4E3C]">Vàng đồng</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full border border-white/50 shadow-sm" style={{ backgroundColor: '#FFF1BC' }} />
                    <span className="text-[10px] text-[#5D4E3C]">Vàng kem</span>
                  </div>
                </div>
              </div>
              
              {/* Nhóm Nước (Water) */}
              <div>
                <p className="text-[10px] font-bold text-[#0056B3] mb-2">💧 NHÓM NƯỚC</p>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full border border-white/50 shadow-sm" style={{ backgroundColor: '#0056B3' }} />
                    <span className="text-[10px] text-[#5D4E3C]">Xanh dương đậm</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full border border-white/50 shadow-sm" style={{ backgroundColor: '#5DB9FF' }} />
                    <span className="text-[10px] text-[#5D4E3C]">Xanh da trời</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full border border-white/50 shadow-sm" style={{ backgroundColor: '#B8F2FF' }} />
                    <span className="text-[10px] text-[#5D4E3C]">Xanh băng</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          FOOTER & RSVP & SHARE SECTION
      ========================================== */}
      <section id="footer-map-section" className="relative z-30 px-4 py-16 md:py-24 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 relative">

          {/* Cột Trái: Form RSVP đăng ký */}
          <div className="glass-card rounded-2xl p-6 md:p-8 shadow-xl border-t-4 border-t-[#738A7C] bg-white/60 z-20">
            {(() => {
              const isClubMaster = guest?.code?.startsWith('clb-') && !guest?.originalClubCode;
              if (isClubMaster) {
                return (
                  <>
                    <h3 className="text-2xl font-bold mb-2 text-center text-[#5D4E3C]">Xác Nhận Thông Tin</h3>
                    <ClubRegisterForm clubCode={guest.code} />
                  </>
                );
              }
              return (
                <>
                  <h3 className="text-2xl font-bold mb-2 text-center text-[#5D4E3C]">Xác Nhận Tham Dự</h3>
                  <p className="text-center text-sm text-[#8B6B4F] mb-6">Sự hiện diện của bạn là niềm vinh hạnh lớn của chúng tôi.</p>
                  {guest?.rsvp && guest.rsvp !== 'pending' && (
                    <div className="mb-6 p-3 rounded-xl bg-[#738A7C]/10 border border-[#738A7C]/20 flex items-center justify-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-[#738A7C]" />
                      <span className="text-sm font-semibold text-[#738A7C]">Đã gửi phản hồi</span>
                    </div>
                  )}
                  <RSVPForm
                    code={guest?.code || "DEMO"}
                    initialRsvp={guest?.rsvp || 'pending'}
                    initialCount={guest?.guestsCount || 1}
                    initialNote={guest?.note || ''}
                  />
                </>
              );
            })()}
          </div>

          {/* Cột Phải: Lan tỏa / Chia sẻ thư mời */}
          <div className="glass-card rounded-2xl p-6 md:p-8 flex flex-col justify-center items-center text-center shadow-lg border border-[#738A7C]/20 bg-white/60 z-20">
            <Share2 className="w-8 h-8 text-[#738A7C] mb-4" />
            <h4 className="font-bold text-[#5D4E3C] mb-2 text-xl">Lan Tỏa Yêu Thương</h4>
            <p className="text-sm text-[#8B6B4F] mb-4">Chia sẻ khoảnh khắc và tấm thiệp điện tử này đến những người bạn đồng hành của bạn.</p>
            <div className="w-full max-w-sm space-y-3">
              <CopyLinkButton />
              <ShareSectionWrapper />
            </div>
          </div>
        </div>

        {/* Chân trang tích hợp bản quyền & Portfolio */}
        <footer className="mt-24 text-center pb-8 z-30 relative">
          <p className="text-[#9A8B7A] text-xs font-sans-modern tracking-widest uppercase">
          Made by{' '}
            <a
              href="https://sennahoangphuc.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#B56543] hover:text-[#D45D3B] transition-colors underline underline-offset-4"
            >
              sennahoangphuc
            </a>
          </p>
         
        </footer>
      </section>
    </div>
  );
}

export default function CinematicInvitation({ guest }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F3ED] flex items-center justify-center text-[#B56543]">Đang tải...</div>}>
      <InvitationContent guest={guest} />
    </Suspense>
  );
}
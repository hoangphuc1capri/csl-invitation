'use client';

import { useEffect, useRef, useMemo, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Sparkles, ContactShadows } from '@react-three/drei';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import CountdownTimer from './CountdownTimer';
import RSVPForm from './RSVPForm';
import ShareSectionWrapper from './ShareSectionWrapper';

// Register GSAP ScrollTrigger
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// ==========================================
// STYLES - Embedded CSS for ceramic theme
// ==========================================
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600;700&display=swap');
  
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
  
  .ceramic-texture-overlay {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 1;
    opacity: 0.03;
    background-image: var(--paper-texture);
    mix-blend-mode: multiply;
  }
  
  .ceramic-card {
    background: linear-gradient(145deg, rgba(247, 243, 237, 0.95), rgba(253, 251, 247, 0.9));
    border: 1px solid var(--terracotta);
    box-shadow: 
      4px 4px 12px rgba(181, 101, 67, 0.1),
      -2px -2px 8px rgba(255, 255, 255, 0.8),
      inset 0 1px 0 rgba(255, 255, 255, 0.5);
    position: relative;
    overflow: hidden;
  }
  
  .ceramic-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, var(--terracotta), var(--burnt-orange), var(--terracotta));
    opacity: 0.6;
  }
  
  .ceramic-card-subtle {
    background: linear-gradient(145deg, rgba(247, 243, 237, 0.7), rgba(253, 251, 247, 0.6));
    border: 1px solid rgba(181, 101, 67, 0.3);
    box-shadow: 
      2px 2px 8px rgba(181, 101, 67, 0.08),
      -1px -1px 4px rgba(255, 255, 255, 0.6);
  }
  
  .ceramic-inset {
    background: linear-gradient(145deg, rgba(139, 107, 79, 0.05), rgba(181, 101, 67, 0.08));
    border: 1px solid rgba(181, 101, 67, 0.2);
    box-shadow: inset 2px 2px 4px rgba(139, 107, 79, 0.1);
  }
  
  .ceramic-text {
    color: var(--clay-brown);
  }
  
  .ceramic-text-dark {
    color: #5D4E3C;
  }
  
  .ceramic-accent {
    color: var(--terracotta);
  }
  
  .ceramic-accent-green {
    color: var(--sage-green);
  }
  
  .ceramic-border {
    border-color: rgba(181, 101, 67, 0.3);
  }
  
  .ceramic-divider {
    height: 1px;
    background: linear-gradient(90deg, transparent, var(--terracotta), transparent);
    opacity: 0.3;
  }
  
  .parallax-section {
    will-change: transform;
  }
  
  .ceramic-glow {
    box-shadow: 
      0 0 20px rgba(212, 93, 59, 0.1),
      4px 4px 16px rgba(181, 101, 67, 0.15);
  }
  
  .ceramic-button {
    background: linear-gradient(145deg, var(--terracotta), #9A5840);
    color: white;
    border: none;
    box-shadow: 
      3px 3px 8px rgba(139, 88, 64, 0.3),
      -1px -1px 4px rgba(255, 228, 196, 0.2);
    transition: all 0.3s ease;
  }
  
  .ceramic-button:hover {
    background: linear-gradient(145deg, #C47550, var(--terracotta));
    transform: translateY(-2px);
    box-shadow: 
      5px 5px 12px rgba(139, 88, 64, 0.4),
      -1px -1px 4px rgba(255, 228, 196, 0.2);
  }

  /* Scroll indicator animation */
  @keyframes ceramic-bounce {
    0%, 100% { transform: translateY(0); opacity: 0.5; }
    50% { transform: translateY(8px); opacity: 0.8; }
  }
  
  .ceramic-scroll-indicator {
    animation: ceramic-bounce 2s ease-in-out infinite;
  }
  
  /* Floating text animation */
  @keyframes gentle-float {
    0%, 100% { transform: translateY(0) rotate(0deg); }
    50% { transform: translateY(-5px) rotate(1deg); }
  }
  
  .ceramic-float {
    animation: gentle-float 4s ease-in-out infinite;
  }
  
  /* Hide scrollbar for filmstrip */
  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }
  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
  
  /* Filmstrip animations */
  .scrollbar-hide {
    scroll-snap-points-x: repeat(288px);
  }
`;

// ==========================================
// 3D COMPONENTS
// ==========================================

function ProceduralVase({ vaseRef, materialRef }) {
  const points = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      const y = (t - 0.5) * 4;
      let x = 1.0;
      if (t < 0.15) x = 0.7 + t * 2;
      else if (t < 0.6) x = 1.0 + Math.sin((t - 0.15) * Math.PI / 0.45) * 0.8;
      else if (t < 0.85) x = 0.6 + Math.cos((t - 0.6) * Math.PI / 0.25) * 0.2;
      else x = 0.5 + (t - 0.85) * 3;
      pts.push(new THREE.Vector2(x, y));
    }
    return pts;
  }, []);

  return (
    <group ref={vaseRef} position={[0, -0.5, 0]}>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[points, 64]} />
        <meshPhysicalMaterial
          ref={materialRef}
          color="#B56543"
          emissive="#3D1F0D"
          emissiveIntensity={0.15}
          roughness={0.9}
          metalness={0.1}
          clearcoat={0.0}
          clearcoatRoughness={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function FloatingShards({ shardsRef }) {
  const count = 30;
  const mesh = useRef();

  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const t = Math.random() * Math.PI * 2;
      const r = 3 + Math.random() * 3;
      const x = Math.cos(t) * r;
      const y = (Math.random() - 0.5) * 8;
      const z = Math.sin(t) * r;
      temp.push({ x, y, z, speed: 0.01 + Math.random() * 0.02 });
    }
    return temp;
  }, [count]);

  useFrame(() => {
    if (!mesh.current) return;
    particles.forEach((particle, i) => {
      particle.y += particle.speed;
      if (particle.y > 5) particle.y = -5;

      dummy.position.set(particle.x, particle.y, particle.z);
      dummy.rotation.x += particle.speed;
      dummy.rotation.y += particle.speed;
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={shardsRef} visible={false}>
      <instancedMesh ref={mesh} args={[null, null, count]}>
        <tetrahedronGeometry args={[0.2, 1]} />
        <meshPhysicalMaterial color="#738A7C" roughness={0.2} clearcoat={1} transmission={0.5} thickness={0.5} />
      </instancedMesh>
    </group>
  );
}

function SceneController() {
  const { camera } = useThree();
  const vaseRef = useRef();
  const materialRef = useRef();
  const shardsRef = useRef();
  const lightRef = useRef();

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

    tl.to(camera.position, { z: 4, y: 1, duration: 1 }, 0)
      .to(vaseRef.current.rotation, { y: Math.PI, duration: 1 }, 0)
      .to(materialRef.current, { roughness: 1.0, emissiveIntensity: 0.05, duration: 1 }, 0);

    tl.to(camera.position, { x: 3, z: 6, duration: 1 }, 1)
      .to(vaseRef.current.rotation, { y: Math.PI * 2, duration: 1 }, 1)
      .call(() => { if (shardsRef.current) shardsRef.current.visible = true; }, null, 1)
      .to(materialRef.current, { roughness: 0.6, emissiveIntensity: 0.1, duration: 1 }, 1);

    tl.to(camera.position, { x: -3, z: 7, y: 2, duration: 1 }, 2)
      .to(vaseRef.current.rotation, { y: Math.PI * 3, duration: 1 }, 2)
      .to(materialRef.current, { roughness: 0.3, metalness: 0.2, emissiveIntensity: 0.15, duration: 1 }, 2);

    tl.to(camera.position, { x: 2, z: 6, y: 0, duration: 1 }, 3)
      .to(vaseRef.current.rotation, { y: Math.PI * 4, duration: 1 }, 3)
      .to(materialRef.current, { roughness: 0.05, metalness: 0.1, clearcoat: 1.0, clearcoatRoughness: 0.1, emissiveIntensity: 0.25, duration: 1 }, 3);

    tl.to(camera.position, { x: 0, z: 7, y: -1, duration: 1 }, 4)
      .to(vaseRef.current.rotation, { y: Math.PI * 5, x: 0.2, duration: 1 }, 4)
      .to(lightRef.current, { intensity: 4, duration: 1 }, 4)
      .to(lightRef.current.position, { x: 2, y: 1, z: 5, duration: 1 }, 4);

    tl.to(camera.position, { z: 5, y: 0, duration: 1 }, 5)
      .to(vaseRef.current.rotation, { y: Math.PI * 6.5, x: 0, duration: 1 }, 5);

    return () => tl.kill();
  }, [camera]);

  useFrame((state) => {
    if (vaseRef.current) vaseRef.current.position.y = -0.5 + Math.sin(state.clock.elapsedTime) * 0.1;
  });

  return (
    <>
      <ambientLight intensity={0.6} />
      <fog attach="fog" args={['#F7F3ED', 5, 20]} />
      <directionalLight ref={lightRef} position={[5, 5, 5]} intensity={1.5} color="#ffffff" castShadow shadow-bias={-0.0001} />
      <directionalLight position={[-5, 3, 2]} intensity={0.8} color="#FFE4C4" />
      <directionalLight position={[0, -3, 3]} intensity={0.3} color="#738A7C" />
      <Environment preset="city" />
      <Sparkles count={150} scale={12} size={1.5} speed={0.2} opacity={0.4} color="#E2D8C5" />
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
        <ProceduralVase vaseRef={vaseRef} materialRef={materialRef} />
      </Float>
      <FloatingShards shardsRef={shardsRef} />
      <ContactShadows position={[0, -2.5, 0]} opacity={0.4} scale={10} blur={2} far={4} color="#8B6B4F" />
    </>
  );
}

// ==========================================
// PARALLAX SECTION COMPONENT
// ==========================================

function ParallaxSection({ children, speed = 0.5, className = '' }) {
  const sectionRef = useRef(null);
  
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const ctx = gsap.context(() => {
      gsap.to(sectionRef.current, {
        y: () => -window.innerHeight * speed * 0.1,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    });
    
    return () => ctx.revert();
  }, [speed]);
  
  return (
    <div ref={sectionRef} className={`parallax-section ${className}`}>
      {children}
    </div>
  );
}

// ==========================================
// HTML LAYOUT COMPONENTS
// ==========================================

export default function CinematicInvitation({ guest }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Inject styles
    const styleId = 'ceramic-invitation-styles';
    if (!document.getElementById(styleId)) {
      const styleEl = document.createElement('style');
      styleEl.id = styleId;
      styleEl.textContent = styles;
      document.head.appendChild(styleEl);
    }

    const lenis = new Lenis({
      duration: 1.5,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      gsap.ticker.remove(lenis.raf);
    };
  }, []);

  if (!mounted) return null;

  const rsvpStatus = {
    confirmed: { label: 'Đã xác nhận tham dự', bg: 'bg-[#738A7C]/20', color: 'text-[#738A7C]' },
    declined: { label: 'Đã thông báo không tham dự', bg: 'bg-[#9A8B7A]/20', color: 'text-[#9A8B7A]' },
    pending: { label: 'Chưa xác nhận', bg: 'bg-[#D45D3B]/10', color: 'text-[#D45D3B]' }
  };
  const currentStatus = rsvpStatus[guest.rsvp] || rsvpStatus.pending;

  return (
    <div className="bg-[#F7F3ED] text-[#5D4E3C] selection:bg-[#D45D3B]/20 scroll-container overflow-x-hidden font-['Cormorant_Garamond',serif]">
      {/* Texture overlay */}
      <div className="ceramic-texture-overlay" />
      
      {/* 3D Canvas */}
      <div className="fixed inset-0 z-0">
        <Canvas shadows dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
          <SceneController />
        </Canvas>
      </div>

      <div className="relative z-10">
        {/* Section 1: Hero */}
        <section className="min-h-screen w-full flex flex-col items-center justify-center p-8 text-center pt-24">
          <div className="space-y-6 mb-12 ceramic-float">
            <h1 
              className="text-7xl md:text-9xl font-bold tracking-tighter ceramic-text-dark"
              style={{ 
                fontFamily: "'Cormorant Garamond', serif",
                background: 'linear-gradient(135deg, #B56543 0%, #D45D3B 50%, #8B6B4F 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(2px 2px 4px rgba(181, 101, 67, 0.2))'
              }}
            >
              HỒN GỐM
            </h1>
            <p className="text-xl md:text-2xl font-light tracking-wide text-[#9A8B7A] max-w-2xl mx-auto leading-relaxed">
              Mỗi con người là một mảnh đất được thời gian nung thành giá trị.
            </p>
          </div>

          {/* Invitation Card */}
          <div className="ceramic-card rounded-3xl p-10 max-w-lg mx-auto mb-20 ceramic-glow">
            <div className="text-center">
              <p className="text-xs uppercase tracking-[0.3em] text-[#9A8B7A] font-semibold mb-3">Trân trọng kính mời</p>
              <div className="ceramic-divider w-16 mx-auto mb-4" />
              <h2 className="text-4xl font-bold text-[#5D4E3C] mb-2">{guest.name}</h2>
              {guest.company && (
                <p className="text-base text-[#9A8B7A] font-medium mt-3 italic">{guest.company}</p>
              )}
            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3">
            <span className="text-xs uppercase tracking-[0.25em] text-[#9A8B7A]">Khám phá thư mời</span>
            <div className="w-[1px] h-14 bg-gradient-to-b from-[#B56543] to-transparent" />
            <svg className="w-5 h-5 text-[#B56543] ceramic-scroll-indicator" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </section>

        {/* Section 2: Hành Trình */}
        <section className="h-[120vh] w-full flex items-center p-8 md:p-24">
          <ParallaxSection speed={0.3} className="max-w-xl">
            <h2 className="text-5xl md:text-7xl font-bold ceramic-text-dark mb-10" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
              Từ Đất Sét Thô
            </h2>
            <p className="text-lg text-[#8B6B4F] leading-relaxed mb-16">
              Chúng ta bắt đầu bằng sự nguyên bản. Những hạt đất sét thô mộc nhất, mang trong mình tiềm năng định hình cả một tập thể lớn.
            </p>
            
            {/* Floating Keywords */}
            <div className="relative h-72">
              <span 
                className="absolute top-0 left-0 text-4xl font-light ceramic-accent opacity-70"
                style={{ transform: 'rotate(-5deg)' }}
              >
                Kết nối
              </span>
              <span 
                className="absolute top-28 right-8 text-3xl font-light ceramic-accent-green opacity-70"
                style={{ transform: 'rotate(3deg)' }}
              >
                Trưởng thành
              </span>
              <span 
                className="absolute bottom-12 left-16 text-5xl font-light ceramic-accent opacity-60"
                style={{ transform: 'rotate(-2deg)' }}
              >
                Cống hiến
              </span>
              {/* Decorative ceramic shard */}
              <svg className="absolute top-16 right-0 w-16 h-16 text-[#B56543] opacity-20" viewBox="0 0 100 100">
                <polygon points="50,10 90,90 10,90" fill="currentColor" />
              </svg>
            </div>
          </ParallaxSection>
        </section>

        {/* Section 3: Những Con Người */}
        <section className="h-[120vh] w-full flex items-center justify-end p-8 md:p-24">
          <ParallaxSection speed={0.4} className="max-w-xl text-right">
            <h2 className="text-5xl md:text-7xl font-bold ceramic-text-dark mb-10" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
              Được Nhào Nặn
            </h2>
            <p className="text-lg text-[#8B6B4F] leading-relaxed mb-12">
              Từng thành viên của UEF Community Connection Center là một nét chạm khắc, làm nên hình hài vững chắc ngày hôm nay.
            </p>
            
            {/* People Grid - Ceramic Card Style */}
            <div className="grid grid-cols-2 gap-5 mt-16">
              {[
                { name: 'Nguyễn Văn A', role: 'Trưởng Ban', quote: 'Kiên nhẫn như nhào đất' },
                { name: 'Trần Thị B', role: 'Phó Ban', quote: 'Tỉ mỉ như vuốt gốm' },
                { name: 'Lê Văn C', role: 'Thành Viên', quote: 'Cháy hết mình như lửa lò' },
                { name: 'Phạm Thị D', role: 'Thành Viên', quote: 'Sáng bóng như nước men' }
              ].map((person, i) => (
                <div 
                  key={i} 
                  className="ceramic-card-subtle rounded-2xl p-5 text-left hover:ceramic-glow transition-all duration-300"
                >
                  <h3 className="font-bold text-[#5D4E3C] text-lg">{person.name}</h3>
                  <p className="text-xs ceramic-accent font-semibold tracking-wide uppercase mt-1">{person.role}</p>
                  <p className="text-sm text-[#9A8B7A] italic mt-3">"{person.quote}"</p>
                </div>
              ))}
            </div>
          </ParallaxSection>
        </section>

        {/* Section 4: Khoảnh Khắc - Masonry Honeycomb Gallery */}
        <section className="min-h-screen w-full relative p-8 md:p-16 pt-32">
          {/* Sticky text */}
          <div className="max-w-lg mb-16 z-10 relative">
            <h2 className="text-5xl md:text-7xl font-bold ceramic-text-dark mb-8" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
              Nung Qua Lửa Đỏ
            </h2>
            <div className="ceramic-inset rounded-2xl p-6">
              <p className="text-lg text-[#8B6B4F] leading-relaxed">
                Những thử thách, những chiến dịch, những đêm thức trắng... Tất cả là ngọn lửa nhiệt huyết nung chín bản lĩnh của chúng ta.
              </p>
            </div>
          </div>
          
          {/* Masonry Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 auto-rows-[200px]">
            {[
              { img: 'photo-1565193566173-7a0ee3dbe261', title: 'Team Building', sub: 'Kết nối yêu thương', span: 'row-span-2 col-span-2' },
              { img: 'photo-1543269865-cbf427effbad', title: 'Kỷ Niệm', sub: 'Những khoảnh khắc', span: '' },
              { img: 'photo-1529156069898-49953e39b3ac', title: 'Cộng Đồng', sub: 'Một nhà một hướng', span: 'row-span-2' },
              { img: 'photo-1552664730-d307ca884978', title: 'Thành Công', sub: 'Nỗ lực được đền', span: '' },
              { img: 'photo-1517486808906-6ca8b3f04846', title: 'Cùng Nhau', sub: 'Gắn bó keo sơn', span: 'col-span-2' },
              { img: 'photo-1522071820081-009f0129c71c', title: 'Hành Trình', sub: 'Vượt khó mở lối', span: 'row-span-2' },
              { img: 'photo-1528605105345-5344ea20e089', title: 'Lửa Trại', sub: 'Đêm sum vầy', span: '' },
              { img: 'photo-1554073981-2faea7c4b9b9', title: 'Chiến Dịch', sub: 'Một ý chí', span: 'col-span-2' }
            ].map((item, i) => (
              <div 
                key={i}
                className={`relative rounded-2xl overflow-hidden group cursor-pointer ${item.span}`}
                style={{
                  boxShadow: '0 4px 20px rgba(139, 107, 79, 0.15)'
                }}
              >
                <img 
                  src={`https://images.unsplash.com/${item.img}?w=500&q=80`}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  loading="lazy"
                />
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {/* Content on hover */}
                <div className="absolute inset-0 flex flex-col justify-end p-4 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0">
                  <div className="w-8 h-0.5 mb-2" style={{ background: '#B56543' }} />
                  <h3 className="text-white font-bold text-lg">{item.title}</h3>
                  <p className="text-white/70 text-sm">{item.sub}</p>
                </div>
                
                {/* Corner accent */}
                <div className="absolute top-3 right-3 w-8 h-8 border-t-2 border-r-2 border-white/30 rounded-tr-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            ))}
          </div>
          
          {/* Decorative line */}
          <div className="mt-16 flex items-center justify-center gap-4">
            <div className="h-px w-16" style={{ background: 'linear-gradient(90deg, transparent, #B56543)' }} />
            <svg className="w-6 h-6" style={{ color: '#B56543' }} fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
            </svg>
            <div className="h-px w-16" style={{ background: 'linear-gradient(90deg, #B56543, transparent)' }} />
          </div>
        </section>

        {/* Section 5: Chương Trình */}
        <section className="min-h-screen w-full flex flex-col justify-center items-center p-8 md:p-24 relative z-10">
          <h2 className="text-5xl md:text-7xl font-bold ceramic-text-dark mb-20 text-center" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            Nước Men Lấp Lánh
          </h2>
          
          <div className="w-full max-w-3xl space-y-6">
            {[
              { time: '17:30', title: 'Check-in & Đón Khách' },
              { time: '18:00', title: 'Opening: Khởi Thổ' },
              { time: '18:45', title: 'Vinh Danh: Lửa Đỏ' },
              { time: '19:30', title: 'Giao Lưu: Men Tráng' },
              { time: '21:00', title: 'Closing: Trọn Vẹn' }
            ].map((item, i) => (
              <div 
                key={i} 
                className="ceramic-card-subtle flex flex-col md:flex-row items-baseline md:items-center gap-4 md:gap-8 p-6 rounded-2xl hover:ceramic-glow transition-all duration-300 group"
              >
                <div className="text-3xl font-bold text-[#D45D3B] font-mono tracking-wider">{item.time}</div>
                <div className="flex-1">
                  <div className="h-px w-0 group-hover:w-16 bg-gradient-to-r from-[#B56543] to-transparent transition-all duration-500 mb-2" />
                  <h3 className="text-xl font-semibold text-[#5D4E3C]">{item.title}</h3>
                </div>
                {/* Ceramic dot */}
                <div className="hidden md:block w-3 h-3 rounded-full bg-gradient-to-br from-[#B56543] to-[#D45D3B] shadow-md" />
              </div>
            ))}
          </div>
        </section>

        {/* Final Section: Minimal Floating Style */}
        <section className="min-h-screen w-full relative z-10" style={{ background: 'transparent' }}>
          <div className="max-w-6xl mx-auto px-4 md:px-8 py-12">
            
            {/* Title - Minimal, floating */}
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold mb-4" style={{ 
                fontFamily: "'Cormorant Garamond', serif",
                color: '#5D4E3C'
              }}>
                Tham Dự Lễ Tri Ân
              </h2>
              <div className="w-16 h-px mx-auto" style={{ background: 'linear-gradient(90deg, transparent, #B56543, transparent)' }} />
            </div>
            
            {/* Grid Layout - Minimal */}
            <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
              {/* Left - Countdown */}
              <div className="text-center">
                <p className="text-xs uppercase tracking-widest mb-6" style={{ color: '#9A8B7A' }}>
                  Đếm ngược
                </p>
                <CountdownTimer targetDate="2026-10-10T18:00:00" />
                <p className="text-sm mt-4" style={{ color: '#9A8B7A' }}>
                  Hẹn gặp bạn tại Hồn Gốm
                </p>
              </div>
              
              {/* Right - RSVP & Details */}
              <div className="space-y-10">
                {/* RSVP - Minimal floating form */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-center" style={{ color: '#5D4E3C' }}>
                    Xác Nhận Tham Dự
                  </h3>
                  
                  {guest.rsvp !== 'pending' && (
                    <div className="text-center mb-4">
                      <span className={`inline-block px-4 py-2 rounded-full text-sm ${currentStatus.bg} ${currentStatus.color}`}>
                        ✓ {currentStatus.label}
                      </span>
                    </div>
                  )}
                  
                  <RSVPForm code={guest.code} initialRsvp={guest.rsvp} initialCount={guest.guestsCount} initialNote={guest.note} />
                </div>
                
                {/* Location - Simple text */}
                <div className="text-center">
                  <h3 className="text-lg font-semibold mb-2" style={{ color: '#5D4E3C' }}>
                    Địa Điểm
                  </h3>
                  <p className="text-sm mb-4" style={{ color: '#8B6B4F' }}>
                    Hội Trường Không Gian Đất Nung
                  </p>
                  <p className="text-xs" style={{ color: '#9A8B7A' }}>
                    Phố Cổ Hà Nội
                  </p>
                  
                  <div className="mt-4 rounded-lg overflow-hidden mx-auto max-w-sm border" style={{ borderColor: 'rgba(181, 101, 67, 0.2)' }}>
                    <iframe 
                      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d124473.63770440558!2d105.71337955!3d21.0286945!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135ab442d57b68f%3A0x1a3d4e5e6f8c3e0a!2zUGjDsm5nIEtow6NvLCBIxrBuZyBUaGnDqm4!5e0!3m2!1svi!2s!4v1609898765432" 
                      width="100%" 
                      height="140" 
                      style={{ border: 0 }} 
                      allowFullScreen="" 
                      loading="lazy" 
                      referrerPolicy="no-referrer-when-downgrade" 
                      className="w-full"
                    />
                  </div>
                </div>
                
                {/* Share - Minimal */}
                <div className="text-center">
                  <ShareSectionWrapper />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

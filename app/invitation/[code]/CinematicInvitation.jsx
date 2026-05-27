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
      <fog attach="fog" args={['#FDFBF7', 5, 20]} />
      <directionalLight ref={lightRef} position={[5, 5, 5]} intensity={1.5} color="#ffffff" castShadow shadow-bias={-0.0001} />
      <directionalLight position={[-5, 3, 2]} intensity={0.8} color="#FFE4C4" />
      <directionalLight position={[0, -3, 3]} intensity={0.3} color="#738A7C" />
      <Environment preset="city" />
      <Sparkles count={150} scale={12} size={1.5} speed={0.2} opacity={0.4} color="#E2D8C5" />
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
        <ProceduralVase vaseRef={vaseRef} materialRef={materialRef} />
      </Float>
      <FloatingShards shardsRef={shardsRef} />
      <ContactShadows position={[0, -2.5, 0]} opacity={0.4} scale={10} blur={2} far={4} />
    </>
  );
}

// ==========================================
// HTML LAYOUT COMPONENTS
// ==========================================

export default function CinematicInvitation({ guest }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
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
    confirmed: { label: 'Đã xác nhận tham dự', color: 'text-emerald-600', bg: 'bg-emerald-100' },
    declined: { label: 'Đã thông báo không tham dự', color: 'text-slate-500', bg: 'bg-slate-100' },
    pending: { label: 'Chưa xác nhận', color: 'text-amber-600', bg: 'bg-amber-100' }
  };
  const currentStatus = rsvpStatus[guest.rsvp] || rsvpStatus.pending;

  return (
    <div className="bg-[#FDFBF7] text-[#1E293B] font-sans selection:bg-[#D45D3B]/20 scroll-container overflow-x-hidden">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Canvas shadows dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
          <SceneController />
        </Canvas>
      </div>

      <div className="relative z-10">
        {/* Section 1: Hero */}
        <section className="min-h-screen w-full flex flex-col items-center justify-center p-8 text-center pt-24">
          <div className="space-y-4 mb-8">
            <h1 className="text-6xl md:text-8xl font-extrabold tracking-tighter" style={{ fontFamily: 'var(--font-display)', background: 'linear-gradient(to right, #B56543, #D45D3B)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              HỒN GỐM
            </h1>
            <p className="text-lg md:text-2xl font-light tracking-wide text-slate-500 max-w-2xl mx-auto">
              Mỗi con người là một mảnh đất được thời gian nung thành giá trị.
            </p>
          </div>

          <div className="bg-white/40 backdrop-blur-md rounded-3xl p-8 shadow-xl shadow-slate-200/50 border border-white/60 max-w-lg mx-auto mb-16">
            <p className="text-xs uppercase tracking-widest text-slate-500 font-bold mb-2">Trân trọng kính mời</p>
            <h2 className="text-3xl font-extrabold text-slate-800">{guest.name}</h2>
            {guest.company && (
              <p className="text-sm text-slate-600 font-medium mt-2">{guest.company}</p>
            )}
          </div>

          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50 animate-bounce">
            <span className="text-xs uppercase tracking-widest">Khám phá thư mời</span>
            <div className="w-[1px] h-12 bg-slate-400"></div>
          </div>
        </section>

        {/* Section 2: Hành Trình */}
        <section className="h-[120vh] w-full flex items-center p-8 md:p-24">
          <div className="max-w-xl">
            <h2 className="text-4xl md:text-6xl font-bold text-slate-800 mb-8" style={{ fontFamily: 'var(--font-display)' }}>Từ Đất Sét Thô</h2>
            <p className="text-lg text-slate-600 leading-relaxed mb-12">Chúng ta bắt đầu bằng sự nguyên bản. Những hạt đất sét thô mộc nhất, mang trong mình tiềm năng định hình cả một tập thể lớn.</p>
            <div className="relative h-64">
              <span className="absolute top-0 left-0 text-3xl font-light text-[#D45D3B] opacity-80 mix-blend-multiply">Kết nối</span>
              <span className="absolute top-20 right-10 text-2xl font-light text-[#738A7C] opacity-80 mix-blend-multiply">Trưởng thành</span>
              <span className="absolute bottom-10 left-20 text-4xl font-light text-[#B56543] opacity-80 mix-blend-multiply">Cống hiến</span>
            </div>
          </div>
        </section>

        {/* Section 3: Những Con Người */}
        <section className="h-[120vh] w-full flex items-center justify-end p-8 md:p-24">
          <div className="max-w-xl text-right">
            <h2 className="text-4xl md:text-6xl font-bold text-slate-800 mb-8" style={{ fontFamily: 'var(--font-display)' }}>Được Nhào Nặn</h2>
            <p className="text-lg text-slate-600 leading-relaxed mb-8">Từng thành viên của UEF Community Connection Center là một nét chạm khắc, làm nên hình hài vững chắc ngày hôm nay.</p>
            <div className="grid grid-cols-2 gap-4 mt-12">
              {[
                { name: 'Nguyễn Văn A', role: 'Trưởng Ban', quote: 'Kiên nhẫn như nhào đất' },
                { name: 'Trần Thị B', role: 'Phó Ban', quote: 'Tỉ mỉ như vuốt gốm' },
                { name: 'Lê Văn C', role: 'Thành Viên', quote: 'Cháy hết mình như lửa lò' },
                { name: 'Phạm Thị D', role: 'Thành Viên', quote: 'Sáng bóng như nước men' }
              ].map((person, i) => (
                <div key={i} className="p-4 bg-white/40 backdrop-blur-lg rounded-2xl border border-white/60 shadow-xl shadow-slate-200/50 text-left">
                  <h3 className="font-bold text-slate-800">{person.name}</h3>
                  <p className="text-xs text-[#D45D3B] font-medium mb-2">{person.role}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: Khoảnh Khắc */}
        <section className="h-[150vh] w-full relative p-8 md:p-24">
          <div className="sticky top-1/4 max-w-lg">
            <h2 className="text-4xl md:text-6xl font-bold text-slate-800 mb-6" style={{ fontFamily: 'var(--font-display)' }}>Nung Qua Lửa Đỏ</h2>
            <p className="text-lg text-slate-600 leading-relaxed">Những thử thách, những chiến dịch, những đêm thức trắng... Tất cả là ngọn lửa nhiệt huyết nung chín bản lĩnh của chúng ta.</p>
          </div>
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute right-[10%] top-[20%] w-64 h-80 bg-slate-200 rounded-3xl overflow-hidden shadow-2xl rotate-6"><img src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80" alt="Memory" className="w-full h-full object-cover opacity-80" /></div>
            <div className="absolute left-[20%] top-[40%] w-72 h-48 bg-slate-300 rounded-3xl overflow-hidden shadow-2xl -rotate-3"><img src="https://images.unsplash.com/photo-1606292225236-db6f1a803d20?w=400&q=80" alt="Memory" className="w-full h-full object-cover opacity-80" /></div>
          </div>
        </section>

        {/* Section 5: Chương Trình */}
        <section className="min-h-screen w-full flex flex-col justify-center items-center p-8 md:p-24 relative z-10">
          <h2 className="text-4xl md:text-6xl font-bold text-slate-800 mb-16 text-center" style={{ fontFamily: 'var(--font-display)' }}>Nước Men Lấp Lánh</h2>
          <div className="w-full max-w-3xl space-y-8">
            {[
              { time: '17:30', title: 'Check-in & Đón Khách' },
              { time: '18:00', title: 'Opening: Khởi Thổ' },
              { time: '18:45', title: 'Vinh Danh: Lửa Đỏ' },
              { time: '19:30', title: 'Giao Lưu: Men Tráng' },
              { time: '21:00', title: 'Closing: Trọn Vẹn' }
            ].map((item, i) => (
              <div key={i} className="flex flex-col md:flex-row items-baseline md:items-center gap-4 md:gap-8 p-6 bg-white/30 backdrop-blur-md rounded-3xl border border-white/50 shadow-lg shadow-orange-500/5 hover:bg-white/50 transition-all">
                <div className="text-3xl font-extrabold text-[#D45D3B] font-mono">{item.time}</div>
                <div className="flex-1"><h3 className="text-xl font-bold text-slate-800">{item.title}</h3></div>
              </div>
            ))}
          </div>
        </section>

        {/* Final Section: Countdown, RSVP and Map */}
        <section className="min-h-screen w-full flex flex-col justify-center items-center pb-24 p-4 md:p-8 relative z-10">
          <div className="w-full max-w-2xl mb-12">
            <CountdownTimer targetDate="2026-10-10T18:00:00" />
          </div>

          <div className="w-full max-w-2xl space-y-6">
            <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 shadow-xl shadow-slate-200/50 border border-white/60">
              <h3 className="text-xl font-bold text-slate-800 text-center mb-6">Xác Nhận Sự Hiện Diện</h3>
              {guest.rsvp !== 'pending' && (
                <div className={`${currentStatus.bg} rounded-xl p-4 text-center shadow-md mb-6`}>
                  <p className={`text-sm font-semibold ${currentStatus.color}`}>✓ {currentStatus.label}</p>
                </div>
              )}
              <RSVPForm code={guest.code} initialRsvp={guest.rsvp} initialCount={guest.guestsCount} initialNote={guest.note} />
            </div>

            <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 shadow-xl shadow-slate-200/50 border border-white/60">
              <h3 className="text-xl font-bold text-slate-800 text-center mb-4">Địa điểm</h3>
              <p className="text-center font-medium text-slate-600 mb-4">Hội Trường Không Gian Đất Nung, Phố Cổ Hà Nội</p>
              <div className="rounded-xl overflow-hidden shadow-md">
                <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d124473.63770440558!2d105.71337955!3d21.0286945!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135ab442d57b68f%3A0x1a3d4e5e6f8c3e0a!2zUGjDsm5nIEtow6NvLCBIxrBuZyBUaGnDqm4!5e0!3m2!1svi!2s!4v1609898765432" width="100%" height="200" style={{ border: 0 }} allowFullScreen="" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="w-full" />
              </div>
            </div>

            <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 shadow-xl shadow-slate-200/50 border border-white/60 text-center">
              <ShareSectionWrapper />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

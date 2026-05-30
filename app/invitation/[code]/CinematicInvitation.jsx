'use client';

import React, { useEffect, useRef, useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Sparkles, ContactShadows } from '@react-three/drei';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import CountdownTimer from './CountdownTimer';
import RSVPForm from './RSVPForm';
import ShareSectionWrapper from './ShareSectionWrapper';
import { Users, Calendar, MapPin, Share2, Link as LinkIcon, QrCode, CheckCircle2 } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for merging tailwind classes safely
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Global styles embedded for ease of integration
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
    background: rgba(255, 255, 255, 0.4);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.5);
    box-shadow: 0 8px 32px 0 rgba(181, 101, 67, 0.05);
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
`;

// ==========================================
// WATER & FIRE EFFECTS COMPONENTS
// ==========================================

function EnhancedSparkles() {
  return (
    <>
      {/* Primary sparkles - Pearl/Ivory tone */}
      <Sparkles 
        count={200} 
        scale={12} 
        size={2.5} 
        speed={0.12} 
        opacity={0.7}
        color="#F5F0E8"
      />
      {/* Secondary sparkles - Soft blue-green (water reflection) */}
      <Sparkles 
        count={80} 
        scale={8} 
        size={1.5} 
        speed={0.25} 
        opacity={0.5}
        color="#B8D4D8"
      />
      {/* Tertiary sparkles - Warm gold highlights */}
      <Sparkles 
        count={50} 
        scale={6} 
        size={1} 
        speed={0.18} 
        opacity={0.4}
        color="#E8D5B7"
      />
      {/* Fine dust particles */}
      <Sparkles 
        count={300} 
        scale={15} 
        size={0.8} 
        speed={0.08} 
        opacity={0.3}
        color="#FFFFFF"
      />
    </>
  );
}

function WaterMist() {
  const meshRef = useRef();
  const mesh2Ref = useRef();
  
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    
    if (meshRef.current) {
      meshRef.current.rotation.y = t * 0.03;
      meshRef.current.material.opacity = 0.06 + Math.sin(t * 0.5) * 0.02;
    }
    
    if (mesh2Ref.current) {
      mesh2Ref.current.rotation.y = -t * 0.02;
      mesh2Ref.current.material.opacity = 0.04 + Math.cos(t * 0.3) * 0.015;
    }
  });

  return (
    <group>
      {/* Outer mist layer */}
      <mesh ref={meshRef} position={[0, -0.5, 0]}>
        <cylinderGeometry args={[4, 4.5, 1.5, 32, 1, true]} />
        <meshBasicMaterial 
          color="#A8C5C8"
          transparent 
          opacity={0.06} 
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      
      {/* Inner mist layer */}
      <mesh ref={mesh2Ref} position={[0, -0.3, 0]}>
        <cylinderGeometry args={[2.5, 3, 2, 32, 1, true]} />
        <meshBasicMaterial 
          color="#C5D8DA"
          transparent 
          opacity={0.04} 
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      
      {/* Ground mist */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshBasicMaterial 
          color="#B8CDB2"
          transparent 
          opacity={0.08} 
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function FireEmbers() {
  const meshRef = useRef();
  const count = 100;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.5 + Math.random() * 3;
      temp.push({
        x: Math.cos(angle) * radius,
        y: Math.random() * 4 - 1,
        z: Math.sin(angle) * radius,
        speed: 0.02 + Math.random() * 0.03,
        offset: Math.random() * Math.PI * 2,
        scale: 0.05 + Math.random() * 0.1
      });
    }
    return temp;
  }, [count]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.elapsedTime;
    
    particles.forEach((p, i) => {
      p.y += p.speed;
      if (p.y > 3) {
        p.y = -1;
        const angle = Math.random() * Math.PI * 2;
        const radius = 1.5 + Math.random() * 3;
        p.x = Math.cos(angle) * radius;
        p.z = Math.sin(angle) * radius;
      }
      
      const wobble = Math.sin(t * 3 + p.offset) * 0.15;
      dummy.position.set(p.x + wobble, p.y, p.z);
      dummy.rotation.set(t + p.offset, t * 0.5 + p.offset, 0);
      dummy.scale.setScalar(p.scale * (0.8 + Math.sin(t * 4 + p.offset) * 0.2));
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group position={[0, -0.5, 0]}>
      <instancedMesh ref={meshRef} args={[null, null, count]}>
        <octahedronGeometry args={[0.15, 0]} />
        <meshBasicMaterial color="#FF4500" transparent opacity={0.9} />
      </instancedMesh>
      {/* Glow effect */}
      <pointLight color="#FF6B35" intensity={0.5} distance={4} position={[0, 1, 0]} />
    </group>
  );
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
      <fog attach="fog" args={['#F7F3ED', 5, 20]} />
      <directionalLight ref={lightRef} position={[5, 5, 5]} intensity={1.5} color="#ffffff" castShadow shadow-bias={-0.0001} />
      <directionalLight position={[-5, 3, 2]} intensity={0.8} color="#FFE4C4" />
      <directionalLight position={[0, -3, 3]} intensity={0.3} color="#738A7C" />
      <Environment preset="city" />
      <EnhancedSparkles />
      <WaterMist />
      <FireEmbers />
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
        <ProceduralVase vaseRef={vaseRef} materialRef={materialRef} />
      </Float>
      <FloatingShards shardsRef={shardsRef} />
      <ContactShadows 
        position={[0, -2.5, 0]} 
        opacity={0.3} 
        scale={12} 
        blur={3} 
        far={5} 
        color="#8B6B4F"
        frames={1}
      />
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

// ==========================================
// MAIN INVITATION LOGIC
// ==========================================
function InvitationContent({ guest }) {
  const searchParams = useSearchParams();
  const nameQuery = searchParams.get('to') || searchParams.get('name');
  const finalName = nameQuery || guest?.name || "Quý Khách";

  const containerRef = useRef(null);
  
  // 3-STAGE TRANSITION TIMELINE (0 = Clay Shaping, 1 = Red Firing, 2 = Polished Glazing)
  const scrollProgress = useMemo(() => ({ value: 0 }), []);

  useEffect(() => {
    // Inject styles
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
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    // ==========================================
    // GSAP ANIMATIONS (GHOST ANCHOR ENGINE)
    // ==========================================

    const mm = gsap.matchMedia();

    mm.add({
      isDesktop: "(min-width: 768px)",
      isMobile: "(max-width: 767px)"
    }, (context) => {
      let { isDesktop, isMobile } = context.conditions;

      // Coordinate and alignment calculation
      const getAnchorCoords = (anchorId) => {
        const anchor = document.getElementById(anchorId);
        if (!anchor) return { x: 0, y: 0, scale: 1 };
        const rect = anchor.getBoundingClientRect();
        return {
          x: rect.left + rect.width / 2 - window.innerWidth / 2,
          y: rect.top + rect.height / 2 - window.innerHeight / 2,
          scale: anchor.offsetWidth / (isDesktop ? 350 : 250)
        };
      };

      // Initial positions
      gsap.set("#persistent-vase-container", { scale: 0.5, opacity: 0, x: 0, y: 0 });
      gsap.set("#invite-card", { y: 50, opacity: 0 });
      gsap.set("#slogan", { opacity: 1, y: 0 });

      // ---- SECTION 1: HERO PIN & ANIMATION ----
      const tlHero = gsap.timeline({
        scrollTrigger: {
          trigger: "#section-1",
          start: "top top",
          end: "+=120%", // Pin length
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        }
      });

      tlHero
        .to("#text-hon", { x: isMobile ? -60 : -150, duration: 1, ease: "power1.inOut" }, 0)
        .to("#text-gom", { x: isMobile ? 60 : 150, duration: 1, ease: "power1.inOut" }, 0)
        .to("#persistent-vase-container", { 
          scale: () => getAnchorCoords("vase-anchor-s1").scale,
          x: () => getAnchorCoords("vase-anchor-s1").x,
          y: () => getAnchorCoords("vase-anchor-s1").y,
          opacity: 1, 
          duration: 1, 
          ease: "back.out(1.2)" 
        }, 0.2)
        .to("#slogan", { opacity: 0, y: -20, duration: 0.5 }, 0.3)
        .to("#invite-card", { y: 0, opacity: 1, duration: 0.8, ease: "power2.out" }, 0.5);


      // ---- SECTION 2: MEMBER GRID (GIAI ĐOẠN 1: HÌNH THÀNH) ----
      gsap.to("#persistent-vase-container", {
        scrollTrigger: {
          trigger: "#section-2",
          start: "top bottom",
          end: "top 30%",
          scrub: 1,
          invalidateOnRefresh: true,
        },
        x: () => getAnchorCoords(isDesktop ? "vase-anchor-s2" : "vase-anchor-s2-mobile").x,
        y: () => getAnchorCoords(isDesktop ? "vase-anchor-s2" : "vase-anchor-s2-mobile").y,
        scale: () => getAnchorCoords(isDesktop ? "vase-anchor-s2" : "vase-anchor-s2-mobile").scale,
        ease: "power2.inOut"
      });

      // ---- SECTION 3: RECAP GALLERY (GIAI ĐOẠN 2: NUNG QUA LỬA ĐỎ) ----
      // Transition from Terracotta Clay to Glowing Fire (scrollProgress 0 -> 1)
      gsap.to(scrollProgress, {
        value: 1.0,
        scrollTrigger: {
          trigger: "#section-3",
          start: "top bottom",
          end: "top 30%",
          scrub: 1,
        }
      });

      // Move vase cleanly to Section 3 gallery space
      gsap.to("#persistent-vase-container", {
        scrollTrigger: {
          trigger: "#section-3",
          start: "top bottom",
          end: "top 30%",
          scrub: 1,
          invalidateOnRefresh: true,
        },
        x: () => getAnchorCoords(isDesktop ? "vase-anchor-s3" : "vase-anchor-s3-mobile").x,
        y: () => getAnchorCoords(isDesktop ? "vase-anchor-s3" : "vase-anchor-s3-mobile").y,
        scale: () => getAnchorCoords(isDesktop ? "vase-anchor-s3" : "vase-anchor-s3-mobile").scale,
        ease: "power2.inOut"
      });

      // ---- SECTION 4: RSVP & DETAILS (GIAI ĐOẠN 3: TRÁNG MEN LẤP LÁNH) ----
      // Transition from Firing Glow to Shiny Glazed Ceramic (scrollProgress 1 -> 2)
      gsap.to(scrollProgress, {
        value: 2.0,
        scrollTrigger: {
          trigger: "#timeline-anchor",
          start: "top bottom",
          end: "top 80%",
          scrub: 1,
        }
      });

      // Move vase to timeline position when entering section 4
      gsap.to("#persistent-vase-container", {
        scrollTrigger: {
          trigger: "#timeline-anchor",
          start: "top bottom",
          end: "top 60%",
          scrub: 1,
          invalidateOnRefresh: true,
        },
        x: () => getAnchorCoords(isDesktop ? "vase-anchor-s4" : "vase-anchor-s4-mobile").x,
        y: () => getAnchorCoords(isDesktop ? "vase-anchor-s4" : "vase-anchor-s4-mobile").y,
        scale: () => getAnchorCoords(isDesktop ? "vase-anchor-s4" : "vase-anchor-s4-mobile").scale,
        ease: "power2.inOut"
      });

      // ---- SECTION 4 (PART 2): SCROLL AWAY ALONG WITH LAYOUT ----
      // When the Map section comes up, push the fixed vase container up so it scrolls away naturally
      gsap.to("#persistent-vase-container", {
        scrollTrigger: {
          trigger: "#footer-map-section",
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
        y: "-=800",
        ease: "none"
      });
      
    });

    return () => {
      lenis.destroy();
      gsap.ticker.remove(lenis.raf);
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  return (
    <div className="relative w-full bg-[#F7F3ED] overflow-hidden" ref={containerRef}>
      <div className="ceramic-texture-overlay" />

      {/* DYNAMIC STORYTELLING 3D WEBGL VASE - Full Background */}
      <div className="fixed inset-0 z-0">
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
        
        {/* Ghost Anchor Hero */}
        <div id="vase-anchor-s1" className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[250px] h-[350px] md:w-[350px] md:h-[500px] pointer-events-none opacity-0" />

        {/* Title Group */}
        <div className="relative flex items-center justify-center z-30 mb-12 gap-6 md:gap-12">
          <h1 
            id="text-hon"
            className="text-6xl md:text-9xl lg:text-[12rem] font-bold tracking-tighter drop-shadow-md text-[#B56543]"
          >
            HỒN
          </h1>
          <h1 
            id="text-gom"
            className="text-6xl md:text-9xl lg:text-[12rem] font-bold tracking-tighter drop-shadow-md text-[#8B6B4F]"
          >
            GỐM
          </h1>
        </div>

        {/* Slogan */}
        <p id="slogan" className="text-lg md:text-xl lg:text-2xl font-light tracking-[0.1em] text-[#8B6B4F] text-center max-w-2xl mt-6 leading-loose italic">
          từ đất sét thô qua lửa nung đến men lấp lánh
        </p>

        {/* Personalized Invite Card */}
        <div id="invite-card" className="absolute bottom-12 md:bottom-24 w-full max-w-md px-4 z-30">
          <div className="glass-card rounded-2xl p-6 md:p-8 text-center border-t border-[#B56543]/20 shadow-xl shadow-[#B56543]/10">
            <p className="text-[10px] md:text-xs uppercase tracking-[0.3em] text-[#9A8B7A] font-semibold mb-4 font-sans-modern">
              Trân Trọng Kính Mời
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#5D4E3C] mb-2">{finalName}</h2>
            <div className="w-12 h-px bg-gradient-to-r from-transparent via-[#B56543] to-transparent mx-auto my-3" />
            <p className="text-sm text-[#8B6B4F] font-medium italic">
              {guest?.company || "Cựu sinh viên Khóa 2020"}
            </p>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce opacity-50 z-10">
          <div className="w-[1px] h-8 bg-[#B56543]" />
          <p className="text-[9px] uppercase tracking-widest text-[#B56543] font-sans-modern">Cuộn Xuống</p>
        </div>
      </section>

      {/* ==========================================
          SECTION 2: MEMBER GRID "Được Nhào Nặn"
      ========================================== */}
      <section id="section-2" className="min-h-screen w-full flex items-center justify-center relative z-10 px-6 py-12 md:py-24">
        {/* Background decorative shards (pointer-events-none) */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-20 right-10 w-64 h-64 bg-[#B56543]/5 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-10 w-96 h-96 bg-[#738A7C]/5 rounded-full blur-3xl" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 max-w-6xl w-full items-center">
          {/* Left Column: Empty space for persistent vase on Desktop - CENTERED */}
          <div className="hidden md:flex items-center justify-end pr-8 min-h-[500px] pointer-events-none">
            <div id="vase-anchor-s2" className="w-[320px] h-[480px] flex items-center justify-center">
              <div className="w-[280px] h-[420px]" />
            </div>
          </div>
          
          {/* Right Column: Text & Grid */}
          <div className="flex flex-col space-y-6 z-30 justify-center min-h-[50vh] md:min-h-[500px]">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#B56543] mb-2 font-sans-modern font-semibold">Giai đoạn 1: Hình Thành</p>
              <h2 className="text-4xl md:text-5xl font-bold text-[#5D4E3C] mb-4">Được Nhào Nặn</h2>
              <p className="text-base text-[#8B6B4F] leading-relaxed">
                Từng thành viên là một nét chạm khắc, từ sự nguyên bản thô sơ của đất sét thô mộc, qua bàn tay nhào nặn khéo léo để định hình nên một tập thể vững vàng.
              </p>
            </div>

            {/* Mobile Anchor space */}
            <div className="block md:hidden w-full h-[300px] flex items-center justify-center pointer-events-none">
              <div id="vase-anchor-s2-mobile" className="w-[180px] h-[260px]" />
            </div>

            {/* Grid */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { name: 'Nguyễn Văn A', role: 'Trưởng Ban', icon: Users },
                { name: 'Trần Thị B', role: 'Phó Ban', icon: Users },
                { name: 'Lê Văn C', role: 'Thành Viên', icon: Users },
                { name: 'Phạm Thị D', role: 'Thành Viên', icon: Users }
              ].map((person, i) => (
                <div key={i} className="glass-card rounded-xl p-5 hover:-translate-y-1 transition-transform duration-300 ceramic-glow">
                  <person.icon className="w-5 h-5 text-[#B56543] mb-3 opacity-70" />
                  <h3 className="font-bold text-[#5D4E3C] text-lg leading-tight">{person.name}</h3>
                  <p className="text-[10px] text-[#738A7C] font-bold tracking-wider uppercase mt-2 font-sans-modern">{person.role}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          SECTION 3: RECAP GALLERY
      ========================================== */}
      <section id="section-3" className="min-h-screen w-full flex items-center justify-center relative z-10 px-6 py-12 md:py-24">
        
        {/* Glow red fire effect overlay in DOM */}
        <div className="absolute inset-0 bg-[#FF3C00]/5 pointer-events-none mix-blend-color-burn blur-xl opacity-80" />

        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.5fr] gap-8 md:gap-12 max-w-7xl w-full items-center">
          
          {/* Left Column: Content & Gallery */}
          <div className="flex flex-col space-y-6 z-30 justify-center min-h-[50vh] md:min-h-[500px]">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#FF4500] mb-2 font-sans-modern font-semibold">Giai đoạn 2: Nung Chín</p>
              <h2 className="text-4xl md:text-5xl font-bold text-[#5D4E3C] mb-4">Nung Qua Lửa Đỏ</h2>
              <p className="text-base text-[#8B6B4F] leading-relaxed">
                Đất nung cần tôi luyện qua nhiệt độ khắc nghiệt. Những thử thách, những đêm thức trắng cống hiến chính là ngọn lửa nung chín bản lĩnh của chúng ta, tạo nên cốt cách kiên cường.
              </p>
            </div>

            {/* Mobile Anchor space */}
            <div className="block md:hidden w-full h-[300px] flex items-center justify-center pointer-events-none">
              <div id="vase-anchor-s3-mobile" className="w-[180px] h-[260px]" />
            </div>

            {/* Gallery Grid */}
            <div className="grid grid-cols-2 gap-3 auto-rows-[140px]">
              <div className="relative rounded-xl overflow-hidden group col-span-2 shadow-sm">
                <img src="https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800&q=80" alt="Team Building" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#5D4E3C]/80 to-transparent flex items-end p-4">
                  <span className="text-white font-medium text-sm">Hành Trình Kỷ Niệm</span>
                </div>
              </div>
              <div className="relative rounded-xl overflow-hidden group shadow-sm">
                <img src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=80" alt="Community" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              </div>
              <div className="relative rounded-xl overflow-hidden group shadow-sm">
                <img src="https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=400&q=80" alt="Success" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              </div>
            </div>

            {/* CTA Card */}
            <a href="#" className="block w-full glass-card rounded-2xl p-5 md:p-6 border border-[#FF4500]/20 hover:border-[#FF4500] hover:bg-white/60 transition-all group ceramic-glow">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 rounded-xl bg-[#FF4500]/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                  <QrCode className="w-6 h-6 text-[#FF4500]" />
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-bold text-[#5D4E3C] flex items-center gap-2">
                    Xem Lại Hành Trình <LinkIcon className="w-4 h-4 opacity-50" />
                  </h4>
                  <p className="text-xs text-[#8B6B4F] mt-1 font-sans-modern">Quét mã QR hoặc nhấn vào đây để xem toàn bộ recap sự kiện.</p>
                </div>
              </div>
            </a>
          </div>

          {/* Right Column: Empty space for vase on Desktop - CENTERED */}
          <div className="hidden md:flex items-center justify-start pl-8 min-h-[500px] pointer-events-none">
            <div id="vase-anchor-s3" className="w-[320px] h-[480px] flex items-center justify-center">
              <div className="w-[280px] h-[420px]" />
            </div>
          </div>

        </div>
      </section>

      {/* ==========================================
          SECTION 4: RSVP & DETAILS
      ========================================== */}
      <section id="section-4" className="min-h-screen w-full relative z-10 flex flex-col justify-center px-4 py-16 md:py-24">
        <div className="max-w-7xl mx-auto w-full">
          {/* Header */}
          <div className="text-center mb-16 z-30 relative">
             <p className="text-xs uppercase tracking-[0.2em] text-[#738A7C] mb-3 font-sans-modern font-semibold">Giai đoạn 3: Hoàn Thiện</p>
             <h2 className="text-4xl md:text-5xl font-bold text-[#5D4E3C] mb-6">Tráng Men Lấp Lánh</h2>
             <div className="w-24 h-px mx-auto bg-gradient-to-r from-transparent via-[#738A7C] to-transparent" />
          </div>

          {/* Vase Anchor - Positioned above Map/Share, outside the grid */}
          <div id="vase-anchor-s4" className="hidden lg:block absolute left-1/2 -translate-x-1/2 w-[280px] h-[250px] pointer-events-none z-20" style={{ top: '380px' }} />
          <div id="vase-anchor-s4-mobile" className="lg:hidden w-full h-[200px] flex items-center justify-center pointer-events-none z-20" />

          {/* 3 Column Layout - Above Map/Share */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr_1.2fr] items-start gap-8 md:gap-12 relative z-30">
            
            {/* Left: Countdown & Info */}
            <div className="flex flex-col space-y-6 order-2 lg:order-1 lg:pt-8">
              <div className="glass-card rounded-2xl p-6 md:p-8 text-center shadow-lg">
                 <Calendar className="w-8 h-8 text-[#738A7C] mx-auto mb-4" />
                 <p className="text-xs uppercase tracking-widest text-[#9A8B7A] mb-4 font-sans-modern">Đếm ngược đến sự kiện</p>
                 <CountdownTimer targetDate="2026-10-10T18:00:00" />
                 <p className="text-sm mt-6 text-[#8B6B4F] font-medium">18:00 • Ngày 10 Tháng 10, 2026</p>
              </div>

              {/* Timeline Mini */}
              <div id="timeline-anchor" className="glass-card rounded-2xl p-6 shadow-md border-l-4 border-l-[#738A7C]">
                 <h4 className="font-bold text-[#5D4E3C] mb-4 text-lg">Timeline Sự Kiện</h4>
                 <div className="space-y-3">
                   {[
                     { t: '17:30', title: 'Đón Khách (Họp Mặt)' },
                     { t: '18:00', title: 'Khởi Thổ (Khai Mạc)' },
                     { t: '19:30', title: 'Lửa Nung (Giao Lưu)' },
                     { t: '21:00', title: 'Men Hoa (Bế Mạc)' }
                   ].map((t, i) => (
                     <div key={i} className="flex justify-between items-center border-b border-[#5D4E3C]/10 pb-2 last:border-0 last:pb-0">
                       <span className="text-[#8B6B4F] text-sm">{t.title}</span>
                       <span className="font-mono text-[#738A7C] font-semibold">{t.t}</span>
                     </div>
                   ))}
                 </div>
              </div>
            </div>

            {/* Center: Empty space for vase on Desktop */}
            <div className="hidden lg:block order-1" />

            {/* Right: RSVP Form */}
            <div className="order-1 lg:order-3 lg:pt-8">
              <div className="glass-card rounded-2xl p-6 md:p-8 shadow-xl border-t-4 border-t-[#738A7C]">
                <h3 className="text-2xl font-bold mb-2 text-center text-[#5D4E3C]">Xác Nhận Tham Dự</h3>
                <p className="text-center text-sm text-[#8B6B4F] mb-6">Sự hiện diện của bạn là niềm vinh hạnh.</p>
                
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
              </div>
            </div>

          </div>

          {/* Map & Social (Bottom) - No white gradient overlay, z-index higher than vase */}
          <div id="footer-map-section" className="mt-20 grid grid-cols-1 md:grid-cols-2 gap-8 relative z-40">
            {/* Map */}
            <div className="glass-card rounded-2xl p-4 md:p-6 flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <MapPin className="w-6 h-6 text-[#B56543]" />
                <div>
                  <h4 className="font-bold text-[#5D4E3C]">Địa Điểm</h4>
                  <p className="text-xs text-[#8B6B4F] font-sans-modern">Hội Trường Không Gian Đất Nung</p>
                </div>
              </div>
              <div className="w-full h-48 rounded-xl overflow-hidden shadow-inner border border-white/40">
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d124473.63770440558!2d105.71337955!3d21.0286945!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135ab442d57b68f%3A0x1a3d4e5e6f8c3e0a!2zUGjDsm5nIEtow6NvLCBIxrBuZyBUaGnDqm4!5e0!3m2!1svi!2s!4v1609898765432" 
                  width="100%" 
                  height="100%" 
                  style={{ border: 0 }} 
                  allowFullScreen="" 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade" 
                />
              </div>
            </div>

            {/* Share */}
            <div className="glass-card rounded-2xl p-6 flex flex-col justify-center items-center text-center">
              <Share2 className="w-8 h-8 text-[#738A7C] mb-4" />
              <h4 className="font-bold text-[#5D4E3C] mb-2 text-xl">Lan Tỏa Yêu Thương</h4>
              <p className="text-sm text-[#8B6B4F] mb-6">Chia sẻ khoảnh khắc và thư mời này đến với những người bạn đồng hành.</p>
              <div className="w-full max-w-sm">
                 <ShareSectionWrapper />
              </div>
            </div>
          </div>
          
          <footer className="mt-24 text-center pb-8 z-30 relative">
            <p className="text-[#9A8B7A] text-xs font-sans-modern tracking-widest uppercase">
              © 2026 Hồn Gốm. Designed with ❤️
            </p>
          </footer>
        </div>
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


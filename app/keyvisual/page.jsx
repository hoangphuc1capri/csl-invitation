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

  /* Water flow animation */
  @keyframes waterFlow {
    0% { transform: translateY(-10px) translateX(0); opacity: 0; }
    10% { opacity: 0.8; }
    90% { opacity: 0.8; }
    100% { transform: translateY(100vh) translateX(20px); opacity: 0; }
  }

  /* Fire ember rising animation */
  @keyframes fireRise {
    0% { transform: translateY(0) translateX(0) scale(1); opacity: 0; }
    10% { opacity: 1; }
    100% { transform: translateY(-100px) translateX(var(--drift)) scale(0.3); opacity: 0; }
  }

  .water-drop {
    position: fixed;
    width: 4px;
    height: 12px;
    background: linear-gradient(180deg, rgba(135,206,235,0.8) 0%, rgba(70,130,180,0.4) 100%);
    border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
    animation: waterFlow linear infinite;
    pointer-events: none;
    z-index: 5;
  }

  .fire-ember {
    position: fixed;
    width: 6px;
    height: 6px;
    background: radial-gradient(circle, #FF6030 0%, #D45D3B 50%, transparent 100%);
    border-radius: 50%;
    animation: fireRise linear infinite;
    pointer-events: none;
    z-index: 5;
    box-shadow: 0 0 10px #FF6030, 0 0 20px #D45D3B;
  }
`;

// Water Droplets Component
function WaterDroplets() {
  const [droplets, setDroplets] = useState([]);

  useEffect(() => {
    setDroplets(
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 8,
        duration: 6 + Math.random() * 4,
        size: 3 + Math.random() * 4
      }))
    );
  }, []);

  return (
    <>
      {droplets.map((drop) => (
        <div
          key={drop.id}
          className="water-drop"
          style={{
            left: `${drop.left}%`,
            top: '-20px',
            animationDelay: `${drop.delay}s`,
            animationDuration: `${drop.duration}s`,
            width: `${drop.size}px`,
            height: `${drop.size * 3}px`
          }}
        />
      ))}
    </>
  );
}

// Fire Embers Component
function FireEmbers() {
  const [embers, setEmbers] = useState([]);

  useEffect(() => {
    setEmbers(
      Array.from({ length: 40 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        bottom: Math.random() * 60,
        delay: Math.random() * 5,
        duration: 3 + Math.random() * 3,
        drift: (Math.random() - 0.5) * 100
      }))
    );
  }, []);

  return (
    <>
      {embers.map((ember) => (
        <div
          key={ember.id}
          className="fire-ember"
          style={{
            left: `${ember.left}%`,
            bottom: `${ember.bottom}%`,
            animationDelay: `${ember.delay}s`,
            animationDuration: `${ember.duration}s`,
            '--drift': `${ember.drift}px`
          }}
        />
      ))}
    </>
  );
}

function OptimizedSparkles() {
  return (
    <>
      <Sparkles
        count={30}
        scale={8}
        size={1.2}
        speed={0.08}
        opacity={0.3}
        color="#F5F0E8"
      />
      <Sparkles
        count={60}
        scale={6}
        size={2}
        speed={0.3}
        opacity={0.8}
        color="#FF6030"
      />
      <Sparkles
        count={40}
        scale={5}
        size={1.5}
        speed={0.25}
        opacity={0.6}
        color="#D45D3B"
      />
      <Sparkles
        count={35}
        scale={10}
        size={1.8}
        speed={0.2}
        opacity={0.5}
        color="#87CEEB"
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
    gradient.addColorStop(0.7, '#E8DCC8');
    gradient.addColorStop(1.0, '#D4C4B0');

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
          color="#F5F0E8"
          emissive="#E8DCC8"
          emissiveIntensity={0.05}
          map={patternTexture}
          roughness={0.15}
          metalness={0.05}
          clearcoat={0.8}
          clearcoatRoughness={0.1}
          side={THREE.DoubleSide}
          onBeforeCompile={(shader) => {
            shader.uniforms.uTransition = { value: 0 };
            materialRef.current.userData.shader = shader;
            shader.fragmentShader = 'uniform float uTransition;\n' + shader.fragmentShader;
            shader.fragmentShader = shader.fragmentShader.replace(
              '#include <map_fragment>',
              `
              #include <map_fragment>
              vec3 creamColor = vec3(0.96, 0.94, 0.91);
              diffuseColor.rgb = mix(creamColor, diffuseColor.rgb, uTransition);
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
    
    // Tăng camera trục X lên 2.05 để đẩy bình 3D lùi thêm về phía bên trái màn hình
    tl.to(camera.position, { x: isMobile ? 0 : 2.05, y: 0.15, z: isMobile ? 5.2 : 4.2, duration: 2.2, ease: "power2.out" }, 0)
      .to(vaseRef.current.rotation, { y: Math.PI * 2.2, duration: 2.5, ease: "power2.out" }, 0)
      .to(materialRef.current.color, { r: 0.96, g: 0.94, b: 0.91, duration: 2 }, 0.5)
      .to(materialRef.current, {
        roughness: 0.15,
        clearcoat: 0.8,
        clearcoatRoughness: 0.1,
        metalness: 0.05,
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
  const playerReadyRef = useRef(false);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://hon-gom.vercel.app';
  const qrLink = 'https://www.uef.edu.vn/servicelearning/hoi-thao-talkshow/dat-ke-chuyen-nguoi-37170?gidzl=lu-tD0QA0YAobB0x1fS38xcKipmRaW8cf9MuEXgI27Ukb-fk4vOFTQYNxpv1mmqezPMzFcQCC8Ck0OW5AW';
  const iframeRef = useRef(null);

  useEffect(() => {
    setQrCodeUrl(`https://api.qrserver.com/v1/create-qr-code/?size=600x600&color=5D4E3C&bgcolor=FDFBF7&data=${encodeURIComponent(qrLink)}`);
  }, [siteUrl]);

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.source === iframeRef.current?.contentWindow) {
        try {
          const data = JSON.parse(event.data);
          if (data.event === 'onReady') {
            playerReadyRef.current = true;
          }
        } catch (e) {}
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    const styleId = 'keyvisual-styles-single-final';
    if (!document.getElementById(styleId)) {
      const styleEl = document.createElement('style');
      styleEl.id = styleId;
      styleEl.textContent = styles;
      document.head.appendChild(styleEl);
    }

    gsap.fromTo("#title-hon",
      { opacity: 0, x: -50 },
      { opacity: 1, x: 0, duration: 1.5, ease: "power2.out", delay: 0.2 }
    );

    gsap.fromTo("#title-gom",
      { opacity: 0, x: 50 },
      { opacity: 1, x: 0, duration: 1.5, ease: "power2.out", delay: 0.2 }
    );

    gsap.fromTo("#qr-card-container",
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 1.5, ease: "power2.out", delay: 0.5 }
    );

    gsap.fromTo(".recap-text", 
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 1.2, ease: "power2.out", delay: 0.4 }
    );
  }, []);

  const handleFirstInteraction = () => {
    if (iframeRef.current) {
      setTimeout(() => {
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
      }, 500);
    }
    window.removeEventListener('click', handleFirstInteraction);
    window.removeEventListener('touchstart', handleFirstInteraction);
  };

  useEffect(() => {
    window.addEventListener('click', handleFirstInteraction);
    window.addEventListener('touchstart', handleFirstInteraction);
    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };
  }, []);

  const toggleSound = () => {
    if (!iframeRef.current || !playerReadyRef.current) return;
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
      
      {/* CSS Fire Embers */}
      <FireEmbers />
      
      {/* CSS Water Droplets */}
      <WaterDroplets />

      {/* BACKGROUND 3D CANVAS */}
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
        src="https://www.youtube.com/embed/9xd8lkDnOLM?enablejsapi=1&autoplay=1&mute=1&loop=1&playlist=9xd8lkDnOLM"
        title="Background Music"
        allow="autoplay"
        className="hidden"
        style={{ position: 'absolute', width: 1, height: 1, pointerEvents: 'none', opacity: 0 }}
      />

      {/* HEADER */}
      <header className="relative z-10 w-full flex items-center justify-between px-6 pt-8 md:px-16 lg:px-24">
        <div className="w-48 md:w-58">
          <Image
            src="/images/logo-csl-uef.png"
            alt="Logo UEF - CSL"
            width={350}
            height={112}
            className="w-full h-auto object-contain"
          />
        </div>
        <div className="text-right text-xs md:text-sm font-semibold tracking-widest text-[#B56543] uppercase font-grandeur">
          Art Exhibition 2026
        </div>
      </header>

      {/* MAIN KEYVISUAL GRID */}
      <main className="relative z-10 w-full px-6 md:px-16 lg:px-24 my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center min-h-[60vh]">
          
          {/* ==========================================
              PANEL BÊN TRÁI (col-span-7): HỒN [bình 3D] GỐM
             ========================================== */}
          <div className="lg:col-span-7 w-full flex flex-col justify-center">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 w-full">
              
              {/* Chữ HỒN */}
              <div id="title-hon" className="w-full sm:w-1/3 text-center sm:text-right opacity-0">
                <h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl xl:text-[10rem] font-black tracking-tighter text-[#5D4E3C] leading-none font-grandeur">
                  HỒN
                </h1>
              </div>

              {/* Khoảng trống cho Bình hoa 3D ở giữa */}
              <div className="w-full sm:w-1/3 h-[250px] sm:h-[400px] pointer-events-none" />

              {/* Chữ GỐM */}
              <div id="title-gom" className="w-full sm:w-1/3 text-center sm:text-left opacity-0">
                <h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl xl:text-[10rem] font-black tracking-tighter text-[#5D4E3C] leading-none font-grandeur">
                  GỐM
                </h1>
              </div>

            </div>
          </div>

          {/* ==========================================
              PANEL BÊN PHẢI (col-span-5): KHUNG QR CODE SIÊU KHỔNG LỒ
             ========================================== */}
          <div className="lg:col-span-5 w-full flex flex-col items-center lg:items-end">
            <div id="qr-card-container" className="opacity-0 w-full max-w-[380px] md:max-w-[480px] lg:max-w-[580px]">
              <div className="glass-card rounded-[36px] p-5 md:p-6 text-center relative group transition-all duration-500 hover:scale-[1.01]">
                
                {/* Corner Flourishes */}
                <div className="absolute top-5 left-5 w-8 h-8 border-l-2 border-t-2 border-[#B56543]/40 rounded-tl-xl transition-all group-hover:w-10 group-hover:h-10" />
                <div className="absolute top-5 right-5 w-8 h-8 border-r-2 border-t-2 border-[#B56543]/40 rounded-tr-xl transition-all group-hover:w-10 group-hover:h-10" />
                <div className="absolute bottom-5 left-5 w-8 h-8 border-l-2 border-b-2 border-[#B56543]/40 rounded-bl-xl transition-all group-hover:w-10 group-hover:h-10" />
                <div className="absolute bottom-5 right-5 w-8 h-8 border-r-2 border-b-2 border-[#B56543]/40 rounded-br-xl transition-all group-hover:w-10 group-hover:h-10" />

                {/* Recap Text */}
                <div className="recap-text space-y-2 mb-5 opacity-0">
                  <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-[#5D4E3C] font-playfair">
                    Recap một năm
                  </h3>
                  <p className="text-xs md:text-sm text-[#8B6B4F]/90 tracking-wide font-light">
                    Nơi những kí ức một năm qua
                  </p>
                </div>

                {/* QR Image Frame */}
                <div className="my-5 mx-auto w-full aspect-square max-w-[280px] md:max-w-[380px] lg:max-w-[450px] bg-[#FDFBF7]/90 rounded-2xl p-4 shadow-inner border-2 border-[#B56543]/20 relative z-10">
                  {qrCodeUrl ? (
                    <Image 
                      src={qrCodeUrl}
                      alt="QR Code"
                      width={450}
                      height={450}
                      className="w-full h-full object-contain"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="w-8 h-8 border-4 border-[#B56543] border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                </div>

                {/* Sound Toggle */}
                <div className="recap-text opacity-0 mt-5 pt-5 border-t border-[#B56543]/20">
                  <div className="flex items-center justify-center gap-2 text-[#8B6B4F]/80">
                    <button
                      onClick={toggleSound}
                      className="flex items-center gap-3 hover:text-[#B56543] transition-colors"
                    >
                      <span className="text-xs md:text-sm font-semibold">{isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}</span>
                      <div className="flex items-end h-4 gap-[2.5px]">
                        <span className="sound-bar" style={{ animationDelay: '0s', animationPlayState: isMuted ? 'paused' : 'running' }} />
                        <span className="sound-bar" style={{ animationDelay: '0.2s', animationDuration: '0.8s', animationPlayState: isMuted ? 'paused' : 'running' }} />
                        <span className="sound-bar" style={{ animationDelay: '0.4s', animationDuration: '1.2s', animationPlayState: isMuted ? 'paused' : 'running' }} />
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
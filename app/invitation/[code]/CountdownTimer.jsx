// app/invitation/[code]/CountdownTimer.jsx
'use client';

import { useState, useEffect } from 'react';

export default function CountdownTimer({ targetDate }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    function calculateTimeLeft() {
      const difference = new Date(targetDate).getTime() - new Date().getTime();
      
      if (difference <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      }
      
      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60)
      };
    }

    setTimeLeft(calculateTimeLeft());
    
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  if (!mounted) {
    return (
      <div className="rounded-2xl p-4" style={{ background: 'rgba(181, 101, 67, 0.1)' }}>
        <div className="flex justify-center gap-3">
          {['Ngày', 'Giờ', 'Phút', 'Giây'].map((label) => (
            <div key={label} className="text-center">
              <div 
                className="w-14 h-16 md:w-16 md:h-20 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(181, 101, 67, 0.15)' }}
              >
                <span className="text-2xl font-bold" style={{ color: '#D45D3B' }}>--</span>
              </div>
              <span className="text-xs mt-2 block" style={{ color: '#9A8B7A' }}>{label}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const timeBlocks = [
    { value: timeLeft.days, label: 'Ngày' },
    { value: timeLeft.hours, label: 'Giờ' },
    { value: timeLeft.minutes, label: 'Phút' },
    { value: timeLeft.seconds, label: 'Giây' }
  ];

  return (
    <div className="rounded-2xl p-4" style={{ background: 'transparent' }}>
      <div className="flex justify-center gap-3">
        {timeBlocks.map(({ value, label }) => (
          <div key={label} className="text-center group">
            <div className="relative">
              <div 
                className="w-14 h-16 md:w-16 md:h-20 rounded-xl flex items-center justify-center"
                style={{ 
                  background: 'linear-gradient(145deg, #B56543, #9A5840)',
                  boxShadow: '0 4px 12px rgba(181, 101, 67, 0.25)'
                }}
              >
                <span className="text-2xl md:text-3xl font-black text-white tabular-nums">
                  {String(value).padStart(2, '0')}
                </span>
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-white/20 rounded-tl-lg rounded-br-md" />
            </div>
            <span className="text-xs mt-2 block" style={{ color: '#9A8B7A' }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

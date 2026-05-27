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
      <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 shadow-xl shadow-slate-200/50 border border-white/60">
        <div className="flex justify-center gap-4">
          {['Ngày', 'Giờ', 'Phút', 'Giây'].map((label) => (
            <div key={label} className="text-center">
              <div className="w-16 h-20 bg-orange-50 rounded-xl flex items-center justify-center">
                <span className="text-2xl font-bold text-orange-500">--</span>
              </div>
              <span className="text-xs text-slate-500 mt-2 block font-medium">{label}</span>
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
    <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 shadow-xl shadow-slate-200/50 border border-white/60">
      <p className="text-center text-xs uppercase tracking-widest text-slate-500 mb-4 font-bold">
        Đếm ngược đến ngày trọng đại
      </p>
      <div className="flex justify-center gap-3 md:gap-4">
        {timeBlocks.map(({ value, label }) => (
          <div key={label} className="text-center group">
            <div className="relative">
              <div className="w-16 h-20 md:w-20 md:h-24 bg-gradient-to-br from-orange-500 to-rose-500 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20 group-hover:shadow-xl transition-all transform group-hover:scale-105">
                <span className="text-2xl md:text-4xl font-black text-white tabular-nums">
                  {String(value).padStart(2, '0')}
                </span>
              </div>
              {/* Decorative corner */}
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-white/30 rounded-tl-lg rounded-br-md" />
            </div>
            <span className="text-xs md:text-sm text-slate-600 mt-2 block font-semibold">{label}</span>
          </div>
        ))}
      </div>
      
      {/* Event reminder */}
      <p className="text-center text-xs text-slate-400 mt-4 font-medium">
        Hẹn gặp bạn tại Hồn Gốm! 🏺
      </p>
    </div>
  );
}

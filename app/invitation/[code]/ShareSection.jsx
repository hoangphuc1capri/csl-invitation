'use client';

import { useState, useEffect } from 'react';

const Icons = {
  Copy: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
  ),
  Check: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  ),
  Loading: () => (
    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  ),
  CopySuccess: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
};

export default function ShareSection({ url }) {
  const [copied, setCopied] = useState(false);
  const [copyLoading, setCopyLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    setIsMobile(checkMobile);
  }, []);

  const handleCopyLink = () => {
    setCopyLoading(true);
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setCopyLoading(false);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleZaloShare = () => {
    if (isMobile) {
      window.location.href = `zalo://share?url=${encodeURIComponent(url)}`;
    } else {
      window.open(`https://zalo.me/share?url=${encodeURIComponent(url)}`, '_blank');
    }
  };

  const handleFacebookShare = () => {
    if (isMobile) {
      window.location.href = `fb-messenger://share?link=${encodeURIComponent(url)}`;
    } else {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
    }
  };

  return (
    <div className="text-center animate-fade-in-up">
      <p className="text-sm text-slate-500 mb-3 font-bold">Chia sẻ lời mời này</p>
      <div className="flex justify-center gap-3 sm:gap-4">
        <button
          onClick={handleFacebookShare}
          className="w-11 h-11 sm:w-12 sm:h-12 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 transition-all shadow-md hover:shadow-lg hover:scale-110 active:scale-95"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
          </svg>
        </button>
        <button
          onClick={handleZaloShare}
          className="w-11 h-11 sm:w-12 sm:h-12 bg-blue-500 text-white rounded-full flex items-center justify-center hover:bg-blue-600 transition-all shadow-md hover:shadow-lg hover:scale-110 active:scale-95"
        >
          <span className="text-xl font-bold">Z</span>
        </button>
        <button
          onClick={handleCopyLink}
          className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all shadow-md hover:shadow-lg hover:scale-110 active:scale-95 ${
            copied 
              ? 'bg-emerald-500 text-white shadow-emerald-500/30' 
              : 'bg-slate-700 text-white hover:bg-slate-800 shadow-slate-500/30'
          }`}
          title="Sao chép link"
          disabled={copyLoading}
        >
          {copyLoading ? (
            <Icons.Loading />
          ) : copied ? (
            <Icons.CopySuccess />
          ) : (
            <Icons.Copy />
          )}
        </button>
      </div>
    </div>
  );
}

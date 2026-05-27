'use client';

import { useState, useEffect } from 'react';
import ShareSection from './ShareSection';

export default function ShareSectionWrapper() {
  const [url, setUrl] = useState('');

  useEffect(() => {
    setUrl(window.location.href);
  }, []);

  if (!url) return null;

  return <ShareSection url={url} />;
}

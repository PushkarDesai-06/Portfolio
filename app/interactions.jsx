'use client';

import { useEffect } from 'react';

export default function Interactions() {
  useEffect(() => {
    import('./enhancements').catch(error => {
      document.documentElement.classList.remove('is-loading');
      console.error(error);
    });
  }, []);
  return null;
}

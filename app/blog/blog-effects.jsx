'use client';

import { useEffect } from 'react';

export default function BlogEffects() {
  useEffect(() => { import('./effects').catch(console.error); }, []);
  return null;
}

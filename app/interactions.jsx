'use client';

import { useEffect } from 'react';
import bindProblemForm from '../problem-form';

export default function Interactions() {
  useEffect(bindProblemForm, []);

  useEffect(() => {
    import('./enhancements').catch(error => {
      document.documentElement.classList.remove('is-loading');
      console.error(error);
    });
  }, []);
  return null;
}

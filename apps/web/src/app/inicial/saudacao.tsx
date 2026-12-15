'use client';

// ==========================================
// SAUDAÇÃO POR HORÁRIO
// ==========================================
import { useEffect, useState } from 'react';

export default function Saudacao() {
  const [saudacao, setSaudacao] = useState('Olá');

  useEffect(() => {
    const h = new Date().getHours();
    if (h < 12) setSaudacao('Bom dia');
    else if (h < 18) setSaudacao('Boa tarde');
    else setSaudacao('Boa noite');
  }, []);

  return <>{saudacao}</>;
}
'use client';
import {useEffect, useRef, useState} from 'react';
import {usePathname} from 'next/navigation';
import {MessageCircle} from 'lucide-react';

export function FloatingContact({href}: {href:string}) {
  const path = usePathname();
  const link = useRef<HTMLAnchorElement>(null);
  const [clear, setClear] = useState(false);
  useEffect(() => {
    const button = link.current;
    if (!button) return;
    let observer:IntersectionObserver;
    function observe() {
      observer?.disconnect();
      setClear(false);
      const rect = button!.getBoundingClientRect();
      const occupied = new Set<Element>();
      observer = new IntersectionObserver(entries => {
        for (const e of entries) {
          if (e.isIntersecting) occupied.add(e.target);
          else occupied.delete(e.target);
        }
        setClear(!occupied.size);
      }, {rootMargin:`-${Math.max(0,rect.top - 6)}px 0px 0px -${Math.max(0,rect.left - 6)}px`});
      for (const el of document.querySelectorAll('header,footer,main form,main nav,main .multi-options,main .sticky-contact,main a,main iframe')) observer.observe(el);
    }
    observe();
    window.addEventListener('resize', observe);
    return () => {observer.disconnect(); window.removeEventListener('resize', observe);};
  }, [path]);
  if (path.startsWith('/admin')) return null;
  return <a ref={link} className="floating-whatsapp" data-clear={clear} href={href}
    target="_blank" rel="noopener noreferrer" aria-label="Contact RE/MAX Elysium on WhatsApp">
    <MessageCircle size={22} aria-hidden="true"/><span>WhatsApp</span>
  </a>;
}

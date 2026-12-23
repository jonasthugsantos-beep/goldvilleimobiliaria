import React, { useState, useEffect } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { MessageCircle, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GOLDVILLE_ASSETS } from '../lib/seedData';

interface NavbarProps {
  currentRoute: string;
  navigate: (route: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentRoute, navigate }) => {
  const { settings } = useSettings();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Início', route: '/' },
    { label: 'Imóveis', route: '/imoveis' },
    { label: 'Empreendimentos', route: '/lancamentos' },
    { label: 'Sobre', route: '/sobre' },
    { label: 'Contato', route: '/contato' },
  ];

  const cleanWhatsapp = (settings.whatsapp || '5511940061001').replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    'Olá, Edson! Acessei o site da Gold Ville Imóveis e gostaria de atendimento.'
  )}`;

  return (
    <header
      className={`sticky top-0 z-40 w-full h-[72px] flex items-center transition-colors duration-200 ${
        scrolled
          ? 'bg-[#0B1220]/95 backdrop-blur-md border-b border-[#1E293B] shadow-lg'
          : 'bg-[#0B1220] border-b border-[#1E293B]/80'
      }`}
    >
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Zone 1: Clean single-line brand wordmark */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] rounded-lg shrink-0 whitespace-nowrap"
        >
          <img
            src={settings.logoUrl || GOLDVILLE_ASSETS.logo}
            alt={settings.commercialName || 'Gold Ville Imóveis'}
            referrerPolicy="no-referrer"
            width={44}
            height={44}
            className="h-11 w-11 object-contain shrink-0"
          />
          <span className="font-editorial text-lg sm:text-xl font-bold tracking-wide text-white whitespace-nowrap shrink-0">
            {settings.commercialName || 'Gold Ville Imóveis'}
          </span>
        </button>

        {/* Zone 2: Single-line navigation links */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {navLinks.map((link) => {
            const isActive = currentRoute === link.route;
            return (
              <button
                key={link.route}
                onClick={() => navigate(link.route)}
                className={`relative px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#D4AF37]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <span>{link.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-3.5 right-3.5 h-0.5 bg-[#C9A227]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary brushed-gold CTA */}
        <div className="hidden sm:flex items-center shrink-0">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-bold text-[#0B1220] bg-[#C9A227] hover:bg-[#D4AF37] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Falar no WhatsApp</span>
          </a>
        </div>

        {/* Mobile menu trigger */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-slate-200 hover:text-white p-2 rounded-md border border-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
          aria-label="Abrir menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5 text-[#D4AF37]" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="md:hidden absolute top-[72px] left-0 right-0 bg-[#0B1220] border-b border-[#1E293B] px-4 pt-3 pb-5 shadow-2xl"
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <button
                  key={link.route}
                  onClick={() => {
                    navigate(link.route);
                    setMobileMenuOpen(false);
                  }}
                  className={`text-left px-4 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    currentRoute === link.route
                      ? 'bg-[#111B2E] text-[#D4AF37]'
                      : 'text-slate-200 hover:bg-[#111B2E]'
                  }`}
                >
                  {link.label}
                </button>
              ))}

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-3 flex items-center justify-center gap-2 bg-[#C9A227] hover:bg-[#D4AF37] text-[#0B1220] font-bold py-3 rounded-md text-xs uppercase tracking-wider transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Falar no WhatsApp</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

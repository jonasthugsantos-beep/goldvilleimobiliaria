import React from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { MessageCircle } from 'lucide-react';
import { trackEvent } from '../lib/analytics';

interface WhatsAppButtonProps {
  customMessage?: string;
  propertyCode?: string;
}

export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({ customMessage, propertyCode }) => {
  const { settings } = useSettings();

  const cleanNumber = (settings.whatsapp || '5511940061001').replace(/\D/g, '');
  const defaultText = propertyCode
    ? `Olá, Edson! Gostaria de informações sobre o imóvel ${propertyCode} da Gold Ville Imóveis.`
    : 'Olá, Edson! Gostaria de atendimento sobre imóveis e galpões da Gold Ville Imóveis.';

  const messageText = customMessage || defaultText;
  const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(messageText)}`;

  const handleClick = () => {
    trackEvent('whatsapp_click', {
      targetId: propertyCode || 'floating_cta',
      targetTitle: 'Botão Flutuante de WhatsApp',
    });
  };

  return (
    <aside aria-label="Atendimento Rápido" className="fixed bottom-6 right-6 z-40 flex items-center group">
      <div className="hidden sm:block mr-3 px-3 py-1.5 rounded-md bg-[#0B1220] text-[#D4AF37] border border-[#1E293B] text-xs font-medium shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
        WhatsApp Gold Ville Imóveis
      </div>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className="flex items-center justify-center w-13 h-13 rounded-full bg-[#25D366] hover:bg-[#20BA59] text-white shadow-xl hover:scale-105 active:scale-95 transition-transform focus:outline-none"
        aria-label="Atendimento via WhatsApp"
      >
        <MessageCircle className="w-6 h-6 fill-white" />
      </a>
    </aside>
  );
};

import React from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { Instagram, Phone, Mail, MapPin, Shield } from 'lucide-react';
import { GOLDVILLE_ASSETS, GOLDVILLE_INSTAGRAM_URL } from '../lib/seedData';

interface FooterProps {
  navigate: (route: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ navigate }) => {
  const { settings } = useSettings();

  const cleanWhatsapp = (settings.whatsapp || '5511940061001').replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}`;
  const instagramUrl = settings.instagramUrl || GOLDVILLE_INSTAGRAM_URL;

  const go = (route: string) => {
    navigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#070D19] border-t border-[#1E293B] text-slate-300 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={settings.logoUrl || GOLDVILLE_ASSETS.logo}
                alt={settings.commercialName || 'Gold Ville Imóveis'}
                referrerPolicy="no-referrer"
                width={48}
                height={48}
                className="h-12 w-12 object-contain shrink-0"
              />
              <span className="font-editorial text-lg font-bold tracking-wide text-white">
                {settings.commercialName || 'Gold Ville Imóveis'}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              {settings.bio ||
                'Fundada em 1988 por Edson Ferreira, especialista em galpões industriais, condomínios logísticos, áreas e imóveis corporativos em Barueri e eixo Castello Branco.'}
            </p>
            <p className="flex items-center gap-2 text-xs text-[#D4AF37] font-medium">
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span>{settings.creci || 'CRECI-SP 69.322'} · Desde 1988</span>
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-4 border-b border-[#1E293B] pb-2">
              Navegação
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => go('/')} className="text-slate-400 hover:text-[#D4AF37] transition-colors">
                  Página Inicial
                </button>
              </li>
              <li>
                <button onClick={() => go('/imoveis')} className="text-slate-400 hover:text-[#D4AF37] transition-colors">
                  Catálogo de Imóveis
                </button>
              </li>
              <li>
                <button onClick={() => go('/lancamentos')} className="text-slate-400 hover:text-[#D4AF37] transition-colors">
                  Empreendimentos
                </button>
              </li>
              <li>
                <button onClick={() => go('/sobre')} className="text-slate-400 hover:text-[#D4AF37] transition-colors">
                  Sobre a Gold Ville
                </button>
              </li>
              <li>
                <button onClick={() => go('/contato')} className="text-slate-400 hover:text-[#D4AF37] transition-colors">
                  Fale Conosco
                </button>
              </li>
            </ul>
          </div>

          {/* Typologies */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-4 border-b border-[#1E293B] pb-2">
              Tipologias
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => go('/imoveis?tipo=galpao')} className="text-slate-400 hover:text-[#D4AF37] transition-colors">
                  Galpões e Logística
                </button>
              </li>
              <li>
                <button onClick={() => go('/imoveis?tipo=comercial')} className="text-slate-400 hover:text-[#D4AF37] transition-colors">
                  Prédios e Salas Comerciais
                </button>
              </li>
              <li>
                <button onClick={() => go('/imoveis?tipo=terreno')} className="text-slate-400 hover:text-[#D4AF37] transition-colors">
                  Terrenos e Áreas Industriais
                </button>
              </li>
              <li>
                <button onClick={() => go('/imoveis?tipo=casa')} className="text-slate-400 hover:text-[#D4AF37] transition-colors">
                  Casas
                </button>
              </li>
              <li>
                <button onClick={() => go('/imoveis?tipo=cobertura')} className="text-slate-400 hover:text-[#D4AF37] transition-colors">
                  Coberturas e Apartamentos
                </button>
              </li>
            </ul>
          </div>

          {/* Verified Contact */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-4 border-b border-[#1E293B] pb-2">
              Canais Oficiais
            </h4>
            <p className="flex items-center gap-2.5 text-sm text-slate-300 tabular-nums">
              <Phone className="w-4 h-4 text-[#C9A227] shrink-0" />
              <span>(11) 94006-1001 · (11) 99119-3000</span>
            </p>
            <p className="flex items-center gap-2.5 text-sm text-slate-300">
              <Mail className="w-4 h-4 text-[#C9A227] shrink-0" />
              <a href={`mailto:${settings.email || 'edson@galpao.net'}`} className="truncate hover:text-[#D4AF37] transition-colors">
                {settings.email || 'edson@galpao.net'}
              </a>
            </p>
            <p className="flex items-start gap-2.5 text-sm text-slate-300">
              <MapPin className="w-4 h-4 text-[#C9A227] shrink-0 mt-0.5" />
              <span className="text-xs leading-relaxed text-slate-400">
                {settings.address || 'Rua Adelino Cardana, 293, Sala 1313 — Centro / Bethaville, Barueri - SP, CEP 06401-147'}
              </span>
            </p>
            <div className="pt-2 flex items-center gap-3">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-md bg-[#111B2E] border border-[#1E293B] hover:border-[#C9A227] hover:text-[#D4AF37] text-slate-300 flex items-center justify-center transition-colors"
                aria-label="Instagram @goldvilleimoveis"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-md bg-[#111B2E] border border-[#1E293B] hover:border-[#25D366] hover:text-[#25D366] text-slate-300 flex items-center justify-center transition-colors"
                aria-label="WhatsApp Gold Ville Imóveis"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-[#1E293B] pt-8 flex flex-col items-center justify-center gap-3 text-xs text-slate-500">
          <p className="text-center">
            &copy; {new Date().getFullYear()} {settings.commercialName || 'Gold Ville Imóveis'} — {settings.brokerName || 'Edson Ferreira'} ({settings.creci || 'CRECI-SP 69.322'}). Todos os direitos reservados.
            <span className="block mt-1 text-[11px] text-slate-500">
              www.goldville.com.br · www.galpao.net · @goldvilleimoveis
            </span>
          </p>

          <button
            onClick={() => go('/admin')}
            className="text-slate-500 hover:text-[#D4AF37] transition-colors text-[11px] underline underline-offset-4 tracking-wider focus:outline-none"
          >
            Painel Admin
          </button>
        </div>
      </div>
    </footer>
  );
};

import React from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { Shield, Award, Users, Instagram, MessageCircle, MapPin, Phone, Mail } from 'lucide-react';
import { GOLDVILLE_ASSETS, GOLDVILLE_INSTAGRAM_URL } from '../lib/seedData';

interface AboutPageProps {
  navigate: (route: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ navigate }) => {
  const { settings } = useSettings();

  const cleanWhatsapp = (settings.whatsapp || '5511940061001').replace(/\D/g, '');
  const directWhatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    'Olá, Edson! Conheci a trajetória da Gold Ville Imóveis pelo site e gostaria de atendimento.'
  )}`;
  const instagramUrl = settings.instagramUrl || GOLDVILLE_INSTAGRAM_URL;

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#0F172A]">
      <section className="bg-[#0B1220] text-white py-16 px-4 sm:px-6 lg:px-8 border-b border-[#1E293B]">
        <div className="max-w-4xl mx-auto text-center space-y-3">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF37] block">
            Desde 1988 · {settings.creci || 'CRECI-SP 69.322'}
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-white tracking-tight">
            Sobre a {settings.commercialName || 'Gold Ville Imóveis'}
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Mais de 35 anos de atuação consultiva na locação e venda de galpões industriais, condomínios logísticos, áreas e imóveis corporativos.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
        <div className="bg-white rounded-xl border border-slate-200 p-8 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-10 items-center shadow-sm">
          <div className="md:col-span-5 space-y-3">
            <div className="rounded-xl overflow-hidden border border-[#C9A227]/25 bg-[#0B1220] aspect-square flex items-center justify-center p-8 sm:p-10 shadow-md">
              <img
                src={settings.logoUrl || GOLDVILLE_ASSETS.logo}
                alt={settings.commercialName || 'Gold Ville Imóveis'}
                referrerPolicy="no-referrer"
                decoding="async"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="text-center pt-1">
              <span className="text-sm font-bold text-[#0B1220] block">
                {settings.commercialName || 'Gold Ville Imóveis'}
              </span>
              <span className="text-xs text-slate-500">
                {settings.brokerName || 'Edson Ferreira'} · {settings.creci || 'CRECI-SP 69.322'}
              </span>
            </div>
          </div>

          <div className="md:col-span-7 space-y-5">
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B1220]">
              Experiência técnica a serviço da sua empresa e do seu patrimônio
            </h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{settings.bio}</p>
            <p className="text-sm text-slate-600 leading-relaxed">{settings.aboutExperience}</p>

            <div className="pt-2 space-y-2 text-xs text-slate-600 border-t border-slate-100">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#C9A227] shrink-0 mt-0.5" />
                <span>{settings.address || 'Rua Adelino Cardana, 293, Sala 1313 — Centro / Bethaville, Barueri - SP, CEP 06401-147'}</span>
              </p>
              <p className="flex items-center gap-2 tabular-nums">
                <Phone className="w-4 h-4 text-[#C9A227] shrink-0" />
                <span>(11) 94006-1001 · (11) 99119-3000</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#C9A227] shrink-0" />
                <span>{settings.email || 'edson@galpao.net'} · www.goldville.com.br · www.galpao.net</span>
              </p>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={directWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#C9A227] hover:bg-[#D4AF37] text-[#0B1220] text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Falar no WhatsApp</span>
              </a>

              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-[#0B1220] text-xs font-semibold hover:bg-slate-100 transition-colors"
              >
                <Instagram className="w-4 h-4" />
                <span>@goldvilleimoveis</span>
              </a>

              <button
                onClick={() => navigate('/imoveis')}
                className="px-4 py-2.5 text-xs font-semibold text-[#0B1220] hover:text-[#9A7A12] transition-colors"
              >
                Ver imóveis →
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-2.5">
            <Shield className="w-6 h-6 text-[#C9A227]" />
            <h3 className="font-editorial text-lg font-bold text-[#0B1220]">Segurança Jurídica</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Conferência completa de matrícula, zoneamento municipal, AVCB e certidões para locação e compra sem surpresas.
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-2.5">
            <Award className="w-6 h-6 text-[#C9A227]" />
            <h3 className="font-editorial text-lg font-bold text-[#0B1220]">Foco Industrial & Logístico</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Curadoria especializada em galpões AAA, centros de distribuição, terrenos planos e projetos Built-to-Suit.
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-2.5">
            <Users className="w-6 h-6 text-[#C9A227]" />
            <h3 className="font-editorial text-lg font-bold text-[#0B1220]">Atendimento Direto</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Contato ágil e confidencial diretamente com Edson Ferreira para empresas, investidores e proprietários.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

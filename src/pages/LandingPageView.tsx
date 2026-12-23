import React, { useState, useEffect } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { Property } from '../types';
import { GOLDVILLE_ASSETS } from '../lib/seedData';
import { MessageCircle, CheckCircle2, Copy, Check, Send } from 'lucide-react';
import confetti from 'canvas-confetti';
import { trackEvent } from '../lib/analytics';

interface LandingPageViewProps {
  slug: string;
  navigate: (route: string) => void;
}

export const LandingPageView: React.FC<LandingPageViewProps> = ({ slug, navigate }) => {
  const { landingPages, properties, settings, submitLead } = useSettings();

  const landingPage = landingPages.find((l) => l.slug === slug) || landingPages[0];
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadSuccess, setLeadSuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (landingPage) {
      trackEvent('page_view', {
        targetId: landingPage.id,
        targetTitle: landingPage.title,
        pageUrl: `/oferta/${landingPage.slug}`,
      });
    }
  }, [slug, landingPage]);

  if (!landingPage) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] text-[#0F172A] pt-24 px-4 text-center">
        <h2 className="text-2xl font-editorial font-bold text-[#0B1220] mb-4">Oferta não encontrada</h2>
        <button
          onClick={() => navigate('/')}
          className="px-6 py-2.5 rounded-md bg-[#0B1220] text-[#D4AF37] font-semibold text-xs uppercase"
        >
          Voltar ao início
        </button>
      </div>
    );
  }

  let linkedProperty: Property | undefined;
  if (landingPage.targetType === 'property' && landingPage.targetId) {
    linkedProperty = properties.find((p) => p.id === landingPage.targetId);
  }

  const cleanWhatsapp = (settings.whatsapp || '5511940061001').replace(/\D/g, '');
  const directWhatsappText = `Olá, Edson! Vi a página especial "${landingPage.title}" da Gold Ville Imóveis e gostaria de receber informações.`;
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(directWhatsappText)}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadPhone.trim()) return;

    setLeadSubmitting(true);
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const campaign = urlParams.get('utm_campaign') || 'Landing Page Gold Ville';
      const utmSource = urlParams.get('utm_source') || 'Instagram';

      await submitLead({
        name: leadName.trim(),
        phone: leadPhone.trim(),
        email: leadEmail.trim() || undefined,
        interestType: 'visita',
        propertyId: landingPage.id,
        propertyTitle: landingPage.title,
        message: `Interesse registrado na página especial: ${landingPage.title}`,
        origin: `Landing Page / ${utmSource}`,
        campaign,
        pageUrl: window.location.href,
      });

      trackEvent('lead_submit', { targetId: landingPage.id, targetTitle: landingPage.title });

      confetti({
        particleCount: 60,
        spread: 55,
        origin: { y: 0.6 },
        colors: ['#0B1220', '#C9A227', '#25D366'],
      });

      setLeadSuccess(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLeadSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#0F172A]">
      <section className="relative min-h-[75vh] flex items-center justify-center py-20 px-4 bg-[#070D19]">
        <div className="absolute inset-0 z-0">
          <img
            src={landingPage.bannerImage || GOLDVILLE_ASSETS.logisticsComplex}
            alt={landingPage.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070D19] via-[#070D19]/80 to-[#070D19]/60" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-5">
          <span className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] font-semibold block">
            Gold Ville Imóveis · {settings.creci || 'CRECI-SP 69.322'}
          </span>

          <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-white tracking-tight leading-tight">
            {landingPage.headline || landingPage.title}
          </h1>

          <p className="text-sm sm:text-lg text-slate-200 max-w-2xl mx-auto leading-relaxed">
            {landingPage.subheadline}
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#formulario"
              className="px-6 py-3 rounded-md bg-[#C9A227] hover:bg-[#D4AF37] text-[#0B1220] font-bold text-xs uppercase tracking-wider"
            >
              Receber ficha técnica
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#25D366] hover:bg-[#20BA5A] text-white font-semibold text-xs uppercase tracking-wider"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>WhatsApp (11) 94006-1001</span>
            </a>
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-md bg-white/10 border border-white/20 text-slate-200 text-xs font-medium"
            >
              {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copiedLink ? 'Copiado' : 'Copiar link'}</span>
            </button>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
          <div className="space-y-4">
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B1220]">
              Destaques da Oportunidade
            </h2>
            {landingPage.highlights.map((h, i) => (
              <div key={i} className="flex items-start gap-3 p-4 rounded-lg bg-white border border-slate-200">
                <CheckCircle2 className="w-5 h-5 text-[#C9A227] shrink-0 mt-0.5" />
                <span className="text-sm text-slate-700">{h}</span>
              </div>
            ))}

            {linkedProperty && (
              <div className="p-4 rounded-lg bg-white border border-slate-200 text-xs text-slate-600 space-y-1 tabular-nums">
                <div className="font-semibold text-[#0B1220] uppercase tracking-wider">Ficha Rápida</div>
                <div>
                  {Number(linkedProperty.area || 0).toLocaleString('pt-BR')} m² · {linkedProperty.neighborhood}, {linkedProperty.city}
                </div>
              </div>
            )}
          </div>

          <div id="formulario" className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-lg">
            <h3 className="font-editorial text-xl sm:text-2xl font-bold text-[#0B1220] mb-1">
              Solicitar Condições
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Atendimento direto com Edson Ferreira (Gold Ville Imóveis).
            </p>

            {!leadSuccess ? (
              <form onSubmit={handleLeadSubmit} className="space-y-4">
                <input
                  type="text"
                  required
                  placeholder="Nome ou Empresa *"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-sm outline-none focus:border-[#0B1220]"
                />
                <input
                  type="tel"
                  required
                  placeholder="WhatsApp (com DDD) *"
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-sm outline-none focus:border-[#0B1220]"
                />
                <input
                  type="email"
                  placeholder="E-mail (opcional)"
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-sm outline-none focus:border-[#0B1220]"
                />
                <button
                  type="submit"
                  disabled={leadSubmitting}
                  className="w-full flex items-center justify-center gap-2 bg-[#C9A227] hover:bg-[#D4AF37] text-[#0B1220] font-bold py-3 rounded-md text-xs uppercase tracking-wider disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{leadSubmitting ? 'Enviando...' : 'Receber apresentação'}</span>
                </button>
              </form>
            ) : (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-editorial text-xl font-bold text-[#0B1220]">Cadastro confirmado</h4>
                <p className="text-xs text-slate-600">Edson Ferreira entrará em contato via WhatsApp.</p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-md bg-[#25D366] text-white font-bold text-xs uppercase"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>Falar no WhatsApp</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </section>

      {landingPage.gallery && landingPage.gallery.length > 0 && (
        <section className="py-12 bg-white border-t border-slate-200">
          <div className="max-w-6xl mx-auto px-4">
            <h3 className="font-editorial text-2xl font-bold text-center text-[#0B1220] mb-8">
              Galeria
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {landingPage.gallery.map((img, i) => (
                <div key={i} className="h-60 rounded-lg overflow-hidden border border-slate-200">
                  <img src={img} alt="Foto da oportunidade" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

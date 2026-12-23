import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { PropertyCard } from '../components/PropertyCard';
import { FinancingSimulator } from '../components/FinancingSimulator';
import { Property, LeadInterest, PROPERTY_TYPE_LABELS } from '../types';
import { formatPriceBRL } from '../lib/format';
import { GOLDVILLE_ASSETS, GOLDVILLE_INSTAGRAM_URL } from '../lib/seedData';
import {
  Maximize2,
  Bed,
  Bath,
  Car,
  MapPin,
  MessageCircle,
  Check,
  CheckCircle2,
  ArrowLeft,
  Copy,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Film,
  FileText,
  Building2,
  Expand,
  X,
  ExternalLink,
  Calendar,
  Phone,
  Mail,
  Download,
  Instagram,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { trackEvent } from '../lib/analytics';
import { AnimatePresence, motion } from 'motion/react';

interface PropertyDetailPageProps {
  slug: string;
  navigate: (route: string) => void;
  onOpenLeadModal: (property?: Property, defaultInterest?: LeadInterest) => void;
}

export const PropertyDetailPage: React.FC<PropertyDetailPageProps> = ({
  slug,
  navigate,
  onOpenLeadModal,
}) => {
  const { properties, settings, submitLead } = useSettings();

  const property = useMemo(
    () => properties.find((p) => p.slug === slug) || properties[0],
    [properties, slug]
  );

  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const [leadName, setLeadName] = useState<string>('');
  const [leadPhone, setLeadPhone] = useState<string>('');
  const [leadEmail, setLeadEmail] = useState<string>('');
  const [leadMessage, setLeadMessage] = useState<string>('');
  const [leadSubmitting, setLeadSubmitting] = useState<boolean>(false);
  const [leadSuccess, setLeadSuccess] = useState<boolean>(false);
  const [leadError, setLeadError] = useState<string>('');

  const formSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setActiveImageIndex(0);
    setLightboxOpen(false);
    setLeadSuccess(false);
    setLeadError('');
    if (property) {
      setLeadMessage(
        `Olá, Edson! Gostaria de agendar uma visita e receber a ficha completa de "${property.title}" (Cód: ${property.code}).`
      );
      trackEvent('property_view', {
        targetId: property.id,
        targetTitle: property.title,
        pageUrl: `/imovel/${property.slug}`,
      });
    }
  }, [slug, property?.id]);

  const galleryImages = useMemo(() => {
    if (!property) return [GOLDVILLE_ASSETS.logisticsComplex];
    const unique = Array.from(
      new Set([property.mainImage, ...(property.gallery || [])].filter(Boolean))
    );
    return unique.length > 0 ? unique : [GOLDVILLE_ASSETS.logisticsComplex];
  }, [property]);

  // Keyboard controls for lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') {
        setActiveImageIndex((prev) => (prev + 1) % galleryImages.length);
      }
      if (e.key === 'ArrowLeft') {
        setActiveImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxOpen, galleryImages.length]);

  const similarProperties = useMemo(() => {
    if (!property) return [];
    const others = properties.filter((p) => p.id !== property.id && p.published);
    const scored = others.sort((a, b) => {
      const aScore =
        (a.propertyType === property.propertyType ? 2 : 0) +
        (a.city === property.city ? 1 : 0);
      const bScore =
        (b.propertyType === property.propertyType ? 2 : 0) +
        (b.city === property.city ? 1 : 0);
      return bScore - aScore;
    });
    return scored.slice(0, 3);
  }, [properties, property]);

  if (!property) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] text-[#0F172A] pt-24 px-4 text-center">
        <h2 className="text-2xl font-editorial font-bold text-[#0B1220] mb-4">
          Imóvel não encontrado
        </h2>
        <button
          onClick={() => navigate('/imoveis')}
          className="px-6 py-2.5 rounded-md bg-[#0B1220] text-[#D4AF37] font-semibold text-xs uppercase tracking-wider"
        >
          Voltar ao catálogo
        </button>
      </div>
    );
  }

  const typeLabel = PROPERTY_TYPE_LABELS[property.propertyType] || property.propertyType;
  const negLabel =
    property.negotiationType === 'venda'
      ? 'Venda'
      : property.negotiationType === 'aluguel'
      ? 'Locação'
      : 'Lançamento';

  const formatPrice = (val: number, type: Property['negotiationType']) => {
    const formatted = formatPriceBRL(val);
    return type === 'aluguel' ? `${formatted} /mês` : formatted;
  };

  const pricePerSqm =
    property.price > 0 && property.area > 0 ? property.price / property.area : 0;

  const isIndustrialOrCommercial =
    property.propertyType === 'galpao' ||
    property.propertyType === 'comercial' ||
    property.propertyType === 'terreno';

  const cleanWhatsapp = (settings.whatsapp || '5511940061001').replace(/\D/g, '');
  const directWhatsappText = `Olá, Edson! Vi a página exclusiva do imóvel "${property.title}" (Cód: ${property.code}) no site da Gold Ville Imóveis e gostaria de agendar uma visita.`;
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(directWhatsappText)}`;
  const instagramUrl = settings.instagramUrl || GOLDVILLE_INSTAGRAM_URL;

  const fullAddress = [property.address, property.neighborhood, property.city, property.state]
    .filter(Boolean)
    .join(', ');
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    fullAddress || `${property.neighborhood}, ${property.city} - ${property.state}`
  )}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToForm = () => {
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadError('');
    if (!leadName.trim() || !leadPhone.trim()) {
      setLeadError('Informe seu nome e WhatsApp para agendar.');
      return;
    }

    setLeadSubmitting(true);
    try {
      await submitLead({
        name: leadName.trim(),
        phone: leadPhone.trim(),
        email: leadEmail.trim() || undefined,
        interestType: 'visita',
        propertyId: property.id,
        propertyTitle: property.title,
        message: leadMessage.trim(),
        origin: 'Landing Page do Imóvel',
        pageUrl: window.location.href,
      });

      trackEvent('lead_submit', {
        targetId: property.id,
        targetTitle: property.title,
      });

      confetti({
        particleCount: 55,
        spread: 50,
        origin: { y: 0.7 },
        colors: ['#0B1220', '#C9A227', '#25D366'],
      });

      setLeadSuccess(true);
    } catch (err) {
      console.error(err);
      setLeadError('Não foi possível enviar agora. Tente pelo WhatsApp.');
    } finally {
      setLeadSubmitting(false);
    }
  };

  // Embed URL normalization for YouTube / Vimeo
  const normalizeVideoEmbed = (url: string) => {
    if (url.includes('youtube.com/watch?v=')) {
      return url.replace('watch?v=', 'embed/').split('&')[0];
    }
    if (url.includes('youtu.be/')) {
      const id = url.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${id}`;
    }
    if (url.includes('vimeo.com/') && !url.includes('player.vimeo.com')) {
      const id = url.split('vimeo.com/')[1]?.split('?')[0];
      return `https://player.vimeo.com/video/${id}`;
    }
    return url;
  };

  const specRows: { label: string; value: string }[] = [
    { label: 'Código de Referência', value: property.code },
    { label: 'Tipo do Imóvel', value: typeLabel },
    { label: 'Finalidade', value: negLabel },
    { label: 'Valor', value: formatPrice(property.price, property.negotiationType) },
    ...(pricePerSqm > 0
      ? [{ label: 'Valor por m²', value: `${formatPriceBRL(pricePerSqm)} /m²${property.negotiationType === 'aluguel' ? '/mês' : ''}` }]
      : []),
    { label: 'Área Total', value: `${Number(property.area || 0).toLocaleString('pt-BR')} m²` },
    ...(property.builtArea && property.builtArea > 0
      ? [{ label: 'Área Construída', value: `${Number(property.builtArea).toLocaleString('pt-BR')} m²` }]
      : []),
    ...(property.condoFee && property.condoFee > 0
      ? [{ label: 'Condomínio', value: `${formatPriceBRL(property.condoFee)} /mês` }]
      : []),
    ...(property.iptu && property.iptu > 0
      ? [{ label: 'IPTU', value: formatPriceBRL(property.iptu) }]
      : []),
    ...(property.bedrooms > 0
      ? [{ label: 'Dormitórios', value: String(property.bedrooms) }]
      : []),
    ...(property.suites > 0
      ? [{ label: 'Suítes', value: String(property.suites) }]
      : []),
    ...(property.bathrooms > 0
      ? [{ label: isIndustrialOrCommercial ? 'Sanitários' : 'Banheiros', value: String(property.bathrooms) }]
      : []),
    ...(property.parkingSpots > 0
      ? [{ label: isIndustrialOrCommercial ? 'Vagas / Pátio' : 'Vagas de Garagem', value: String(property.parkingSpots) }]
      : []),
    { label: 'Bairro', value: property.neighborhood },
    { label: 'Cidade / UF', value: `${property.city} — ${property.state || 'SP'}` },
    ...(property.address ? [{ label: 'Endereço / Eixo', value: property.address }] : []),
  ];

  const jumpLinks = [
    { id: 'visao-geral', label: 'Visão Geral' },
    { id: 'galeria', label: `Galeria (${galleryImages.length})` },
    { id: 'ficha-tecnica', label: 'Ficha Técnica' },
    ...(property.features?.length ? [{ id: 'infraestrutura', label: 'Infraestrutura' }] : []),
    ...(property.videoUrl ? [{ id: 'video', label: 'Vídeo' }] : []),
    { id: 'localizacao', label: 'Localização' },
    ...(property.price > 0 ? [{ id: 'financiamento', label: 'Simulador' }] : []),
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#0F172A] pb-20 lg:pb-16">
      {/* 1. IMMERSIVE FULL-BLEED LANDING PAGE HERO */}
      <section className="relative min-h-[64vh] lg:min-h-[72vh] flex flex-col justify-end bg-[#070D19] text-white overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={galleryImages[0]}
            alt={property.title}
            referrerPolicy="no-referrer"
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070D19] via-[#070D19]/60 to-[#070D19]/45" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070D19]/85 via-[#070D19]/35 to-transparent" />
        </div>

        {/* Top action overlay row */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4 flex items-center justify-between gap-3">
          <button
            onClick={() => navigate('/imoveis')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-200 hover:text-white bg-[#070D19]/60 backdrop-blur-md px-3.5 py-2 rounded-md border border-white/15 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 text-[#D4AF37]" />
            <span>Catálogo</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#070D19]/60 backdrop-blur-md border border-white/15 text-xs font-medium text-slate-100 hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copiado' : 'Compartilhar'}</span>
            </button>

            <button
              onClick={() => setLightboxOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#070D19]/60 backdrop-blur-md border border-white/15 text-xs font-medium text-slate-100 hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap tabular-nums"
            >
              <Expand className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{galleryImages.length} {galleryImages.length === 1 ? 'foto' : 'fotos'}</span>
            </button>
          </div>
        </div>

        {/* Hero headline & conversion anchor */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-24 pb-10 sm:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <p className="text-xs sm:text-[13px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                {typeLabel} · {negLabel} · Cód. {property.code}
              </p>

              <h1
                className="font-editorial font-bold text-white leading-[1.1] tracking-tight text-balance"
                style={{ fontSize: 'clamp(1.85rem, 4.4vw, 3.6rem)' }}
              >
                {property.title}
              </h1>

              <p className="flex items-center gap-2 text-sm sm:text-base text-slate-200">
                <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>
                  {property.address ? `${property.address} — ` : ''}
                  {property.neighborhood}, {property.city} - {property.state || 'SP'}
                </span>
              </p>
            </div>

            <div className="lg:col-span-4 lg:text-right space-y-4">
              <div className="tabular-nums">
                <span className="text-xs uppercase tracking-[0.18em] text-slate-300 block mb-1">
                  Investimento · {negLabel}
                </span>
                <span className="font-editorial text-3xl sm:text-4xl font-bold text-white block">
                  {formatPrice(property.price, property.negotiationType)}
                </span>
                {pricePerSqm > 0 && (
                  <span className="text-xs text-[#D4AF37] block mt-1">
                    {formatPriceBRL(pricePerSqm)} /m²{property.negotiationType === 'aluguel' ? '/mês' : ''}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap lg:justify-end gap-2.5">
                <button
                  onClick={scrollToForm}
                  className="inline-flex items-center justify-center gap-2 bg-[#C9A227] hover:bg-[#D4AF37] text-[#0B1220] font-bold px-5 py-3 rounded-md text-xs uppercase tracking-wider transition-colors whitespace-nowrap"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Agendar Visita</span>
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('whatsapp_click', { targetId: property.id, targetTitle: property.title })}
                  className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/25 font-semibold px-5 py-3 rounded-md text-xs uppercase tracking-wider transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-[#D4AF37]" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EXECUTIVE KEY SPECS ROW (Full-width structured strip) */}
      <section className="bg-[#0B1220] text-white border-y border-[#1E293B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-6 tabular-nums">
            <div className="space-y-1">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                Área Total
              </span>
              <strong className="font-editorial text-xl sm:text-2xl font-bold block">
                {Number(property.area || 0).toLocaleString('pt-BR')} m²
              </strong>
            </div>

            {property.builtArea && property.builtArea > 0 ? (
              <div className="space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Área Construída
                </span>
                <strong className="font-editorial text-xl sm:text-2xl font-bold block">
                  {Number(property.builtArea).toLocaleString('pt-BR')} m²
                </strong>
              </div>
            ) : (
              <div className="space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Bed className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Dormitórios
                </span>
                <strong className="font-editorial text-xl sm:text-2xl font-bold block">
                  {property.bedrooms || '—'}
                </strong>
              </div>
            )}

            <div className="space-y-1">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Bath className="w-3.5 h-3.5 text-[#D4AF37]" />
                {isIndustrialOrCommercial ? 'Sanitários' : 'Banheiros'}
              </span>
              <strong className="font-editorial text-xl sm:text-2xl font-bold block">
                {property.bathrooms || '—'}
              </strong>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Car className="w-3.5 h-3.5 text-[#D4AF37]" />
                {isIndustrialOrCommercial ? 'Vagas / Pátio' : 'Vagas'}
              </span>
              <strong className="font-editorial text-xl sm:text-2xl font-bold block">
                {property.parkingSpots || '—'}
              </strong>
            </div>

            <div className="space-y-1 col-span-2 sm:col-span-4 lg:col-span-1 border-t lg:border-t-0 lg:border-l border-[#1E293B] pt-4 lg:pt-0 lg:pl-6">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
                Encargos Mensais
              </span>
              <div className="text-xs sm:text-sm text-slate-200 space-y-0.5 pt-0.5">
                {(property.condoFee ?? 0) > 0 && (
                  <div>Cond.: {formatPriceBRL(property.condoFee!)}</div>
                )}
                {(property.iptu ?? 0) > 0 && (
                  <div>IPTU: {formatPriceBRL(property.iptu!)}</div>
                )}
                {!(property.condoFee ?? 0) && !(property.iptu ?? 0) && (
                  <div className="text-[#D4AF37] font-medium">Consulte condições</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HORIZONTAL JUMP-NAV STRIP (Compact single-line navigation) */}
      <nav
        aria-label="Seções do imóvel"
        className="bg-white border-b border-slate-200 sticky top-[72px] z-30 hidden md:block"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-6 overflow-x-auto no-scrollbar">
          {jumpLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollToSection(link.id)}
              className="py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-600 hover:text-[#0B1220] border-b-2 border-transparent hover:border-[#C9A227] transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </button>
          ))}
        </div>
      </nav>

      {/* 4. MAIN LANDING PAGE CONTENT + STICKY CONSULTATION SIDEBAR */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT COLUMN — Editorial Story & Complete Data */}
          <div className="lg:col-span-8 space-y-12">
            {/* 4A. Overview */}
            <section id="visao-geral" className="scroll-mt-32 space-y-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7A12] block mb-1.5">
                  01. Apresentação Executiva
                </span>
                <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B1220]">
                  Visão geral desta oportunidade
                </h2>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8">
                <p className="text-sm sm:text-base text-slate-700 leading-[1.78] whitespace-pre-line max-w-[72ch]">
                  {property.description}
                </p>
              </div>
            </section>

            {/* 4B. Full Interactive Gallery */}
            <section id="galeria" className="scroll-mt-32 space-y-4">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7A12] block mb-1.5">
                    02. Acervo Fotográfico
                  </span>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B1220]">
                    Galeria de Imagens
                  </h2>
                </div>
                <button
                  onClick={() => setLightboxOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1220] hover:text-[#9A7A12] whitespace-nowrap shrink-0"
                >
                  <Expand className="w-4 h-4 text-[#C9A227]" />
                  <span>Tela cheia</span>
                </button>
              </div>

              <div className="space-y-3">
                <div
                  onClick={() => setLightboxOpen(true)}
                  className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#0B1220] border border-slate-200 shadow-sm cursor-zoom-in group"
                >
                  <img
                    src={galleryImages[activeImageIndex] || galleryImages[0]}
                    alt={`${property.title} — Foto ${activeImageIndex + 1}`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070D19]/55 via-transparent to-transparent pointer-events-none" />

                  {galleryImages.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : galleryImages.length - 1));
                        }}
                        className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#0B1220]/75 hover:bg-[#0B1220] text-white transition-colors"
                        aria-label="Foto anterior"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveImageIndex((prev) => (prev < galleryImages.length - 1 ? prev + 1 : 0));
                        }}
                        className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#0B1220]/75 hover:bg-[#0B1220] text-white transition-colors"
                        aria-label="Próxima foto"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}

                  <span className="absolute bottom-3.5 right-4 text-xs font-medium text-white tabular-nums">
                    {activeImageIndex + 1} / {galleryImages.length}
                  </span>
                </div>

                {galleryImages.length > 1 && (
                  <div className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                    {galleryImages.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveImageIndex(idx)}
                        className={`w-24 h-16 sm:w-28 sm:h-20 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                          activeImageIndex === idx
                            ? 'border-[#C9A227] opacity-100'
                            : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={img}
                          alt={`Miniatura ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* 4C. Complete Technical Specification Sheet */}
            <section id="ficha-tecnica" className="scroll-mt-32 space-y-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7A12] block mb-1.5">
                  03. Dados Completos
                </span>
                <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B1220]">
                  Ficha Técnica Detalhada
                </h2>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <dl className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 divide-slate-100">
                  {specRows.map((row, idx) => (
                    <div
                      key={row.label}
                      className={`px-6 py-4 flex items-center justify-between gap-4 border-b border-slate-100 ${
                        idx % 2 === 0 ? 'sm:border-r sm:border-slate-100' : ''
                      }`}
                    >
                      <dt className="text-xs uppercase tracking-wider text-slate-500 font-medium">
                        {row.label}
                      </dt>
                      <dd className="text-sm font-semibold text-[#0B1220] text-right tabular-nums">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>

            {/* 4D. Infrastructure & Differentials */}
            {property.features && property.features.length > 0 && (
              <section id="infraestrutura" className="scroll-mt-32 space-y-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7A12] block mb-1.5">
                    04. Diferenciais &amp; Estrutura
                  </span>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B1220]">
                    Infraestrutura Completa
                  </h2>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                    {property.features.map((feat, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 pb-3 border-b border-slate-100 last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#C9A227] shrink-0 mt-0.5" />
                        <span className="text-sm text-slate-700 leading-snug">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* 4E. Video Presentation */}
            {property.videoUrl && (
              <section id="video" className="scroll-mt-32 space-y-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7A12] block mb-1.5">
                    Apresentação em Vídeo
                  </span>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B1220] flex items-center gap-2">
                    <Film className="w-6 h-6 text-[#C9A227]" />
                    <span>Tour Audiovisual</span>
                  </h2>
                </div>
                <div className="bg-[#0B1220] rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                  {property.videoUrl.match(/\.(mp4|webm|mov|ogg)($|\?)/i) ||
                  property.videoUrl.startsWith('data:video') ||
                  property.videoUrl.includes('blob.vercel-storage.com') ? (
                    <video
                      src={property.videoUrl}
                      controls
                      preload="metadata"
                      playsInline
                      className="w-full max-h-[520px] object-contain"
                    />
                  ) : (
                    <div className="aspect-video w-full">
                      <iframe
                        src={normalizeVideoEmbed(property.videoUrl)}
                        title={`Vídeo de ${property.title}`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        loading="lazy"
                        className="w-full h-full"
                      />
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* 4F. Documents & Technical Attachments */}
            {property.attachments && property.attachments.length > 0 && (
              <section className="space-y-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7A12] block mb-1.5">
                    Material Técnico
                  </span>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B1220]">
                    Plantas, Memoriais e Anexos
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {property.attachments.map((att, idx) => (
                    <a
                      key={idx}
                      href={att.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 p-4 rounded-xl bg-white hover:border-[#C9A227] border border-slate-200 transition-colors"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <FileText className="w-5 h-5 text-[#C9A227] shrink-0" />
                        <span className="text-sm font-medium text-[#0B1220] truncate">
                          {att.name}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A7A12] shrink-0">
                        <Download className="w-3.5 h-3.5" />
                        Abrir
                      </span>
                    </a>
                  ))}
                </div>
              </section>
            )}

            {/* 4G. Location & Accessibility */}
            <section id="localizacao" className="scroll-mt-32 space-y-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7A12] block mb-1.5">
                  05. Posicionamento Estratégico
                </span>
                <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B1220]">
                  Localização e Entorno
                </h2>
              </div>

              <div className="bg-[#0B1220] text-white rounded-xl p-6 sm:p-8 border border-[#1E293B] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-widest text-[#D4AF37] font-semibold">
                    {property.city} — {property.state || 'SP'}
                  </p>
                  <p className="font-editorial text-xl sm:text-2xl font-bold text-white">
                    {property.neighborhood}
                  </p>
                  {property.address && (
                    <p className="text-sm text-slate-300 max-w-xl">{property.address}</p>
                  )}
                </div>

                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#C9A227] hover:bg-[#D4AF37] text-[#0B1220] font-bold text-xs uppercase tracking-wider transition-colors whitespace-nowrap shrink-0"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Abrir no Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </section>

            {/* 4H. Financing & Investment Simulator */}
            {property.price > 0 && (
              <section id="financiamento" className="scroll-mt-32 space-y-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7A12] block mb-1.5">
                    06. Planejamento Financeiro
                  </span>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B1220]">
                    Simulação de Condições
                  </h2>
                </div>
                <FinancingSimulator propertyPrice={property.price} propertyTitle={property.title} />
              </section>
            )}

            {/* 4I. Institutional Trust Block (Official Logo) */}
            <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-xl bg-[#0B1220] border border-[#C9A227]/30 flex items-center justify-center p-4 shrink-0">
                <img
                  src={settings.logoUrl || GOLDVILLE_ASSETS.logo}
                  alt={settings.commercialName || 'Gold Ville Imóveis'}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="space-y-2 text-center sm:text-left">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A7A12]">
                  Desde 1988 · {settings.creci || 'CRECI-SP 69.322'}
                </p>
                <h3 className="font-editorial text-xl font-bold text-[#0B1220]">
                  Assessoria direta com {settings.commercialName || 'Gold Ville Imóveis'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xl">
                  Mais de 35 anos de atuação segura em Barueri, Alphaville, Tamboré, Osasco e eixo Rodovia Castello Branco. Conferência documental, zoneamento e negociação conduzidos diretamente por {settings.brokerName || 'Edson Ferreira'}.
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-1.5 pt-1 text-xs text-slate-700 tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#C9A227]" />
                    (11) 94006-1001 · (11) 99119-3000
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#C9A227]" />
                    {settings.email || 'edson@galpao.net'}
                  </span>
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#9A7A12] transition-colors"
                  >
                    <Instagram className="w-3.5 h-3.5 text-[#C9A227]" />
                    @goldvilleimoveis
                  </a>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN — High-Conversion Sticky Consultation Card */}
          <aside className="lg:col-span-4" ref={formSectionRef}>
            <div className="lg:sticky lg:top-[132px] bg-white rounded-xl border border-slate-200 p-6 sm:p-7 shadow-lg space-y-6">
              <div className="space-y-1">
                <span className="text-xs uppercase tracking-wider text-slate-500 block">
                  Valor de {negLabel} · Cód. {property.code}
                </span>
                <div className="font-editorial text-3xl font-bold text-[#0B1220] tracking-tight tabular-nums">
                  {formatPrice(property.price, property.negotiationType)}
                </div>
                {((property.condoFee ?? 0) > 0 || (property.iptu ?? 0) > 0) && (
                  <div className="text-xs text-slate-500 pt-1.5 space-y-0.5 tabular-nums">
                    {(property.condoFee ?? 0) > 0 && (
                      <div>Condomínio: {formatPriceBRL(property.condoFee!)} /mês</div>
                    )}
                    {(property.iptu ?? 0) > 0 && (
                      <div>IPTU: {formatPriceBRL(property.iptu!)}</div>
                    )}
                  </div>
                )}
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { targetId: property.id, targetTitle: property.title })}
                className="w-full flex items-center justify-center gap-2 bg-[#C9A227] hover:bg-[#D4AF37] text-[#0B1220] font-bold py-3.5 px-4 rounded-md text-xs uppercase tracking-wider transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp (11) 94006-1001</span>
              </a>

              <div className="pt-5 border-t border-slate-100">
                <h3 className="font-editorial text-lg font-bold text-[#0B1220] mb-1">
                  Agendar Visita Técnica
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  Receba ficha técnica completa e confirme o melhor horário com {settings.brokerName || 'Edson Ferreira'}.
                </p>

                {!leadSuccess ? (
                  <form onSubmit={handleInquirySubmit} className="space-y-3">
                    {leadError && (
                      <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md px-3 py-2">
                        {leadError}
                      </p>
                    )}
                    <input
                      type="text"
                      required
                      placeholder="Nome ou Empresa"
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-sm text-[#0F172A] outline-none focus:border-[#0B1220]"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="WhatsApp (com DDD)"
                      value={leadPhone}
                      onChange={(e) => setLeadPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-sm text-[#0F172A] outline-none focus:border-[#0B1220]"
                    />
                    <input
                      type="email"
                      placeholder="E-mail (opcional)"
                      value={leadEmail}
                      onChange={(e) => setLeadEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-sm text-[#0F172A] outline-none focus:border-[#0B1220]"
                    />
                    <textarea
                      rows={3}
                      value={leadMessage}
                      onChange={(e) => setLeadMessage(e.target.value)}
                      placeholder="Conte rapidamente sua necessidade ou horário preferido"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-xs text-[#0F172A] outline-none focus:border-[#0B1220] resize-none"
                    />
                    <button
                      type="submit"
                      disabled={leadSubmitting}
                      className="w-full bg-[#0B1220] hover:bg-[#111B2E] text-white font-semibold py-3.5 rounded-md text-xs uppercase tracking-wider transition-colors disabled:opacity-50"
                    >
                      {leadSubmitting ? 'Enviando...' : 'Solicitar Agendamento'}
                    </button>
                  </form>
                ) : (
                  <div className="p-5 rounded-lg bg-emerald-50 border border-emerald-200 text-center space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                    <h4 className="font-semibold text-sm text-emerald-900">
                      Solicitação recebida com sucesso
                    </h4>
                    <p className="text-xs text-slate-600">
                      Nossa equipe retornará em breve para confirmar sua visita.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1">
                <ShieldCheck className="w-4 h-4 text-[#C9A227] shrink-0" />
                <span>Atendimento seguro · {settings.creci || 'CRECI-SP 69.322'}</span>
              </div>
            </div>
          </aside>
        </div>

        {/* 5. SIMILAR OPPORTUNITIES */}
        {similarProperties.length > 0 && (
          <section className="pt-16 mt-16 border-t border-slate-200">
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7A12] block mb-1">
                  Continue Explorando
                </span>
                <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B1220]">
                  Outras Oportunidades Selecionadas
                </h2>
              </div>
              <button
                onClick={() => navigate('/imoveis')}
                className="text-xs font-semibold text-[#0B1220] hover:text-[#9A7A12] whitespace-nowrap"
              >
                Ver catálogo →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {similarProperties.map((p) => (
                <PropertyCard
                  key={p.id}
                  property={p}
                  onSelect={(s) => navigate(`/imovel/${s}`)}
                  onOpenLeadModal={() => onOpenLeadModal(p)}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* MOBILE STICKY BOTTOM ACTION BAR (compact 56px height) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0B1220]/96 backdrop-blur-md border-t border-[#1E293B] px-3 py-2 flex items-center gap-2.5">
        <div className="min-w-0 flex-1 tabular-nums">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 block leading-tight">
            {negLabel}
          </span>
          <span className="font-editorial text-sm font-bold text-white truncate block">
            {formatPrice(property.price, property.negotiationType)}
          </span>
        </div>
        <button
          onClick={scrollToForm}
          className="px-3.5 py-2.5 rounded-md bg-white/10 text-white text-xs font-semibold whitespace-nowrap shrink-0"
        >
          Agendar
        </button>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-md bg-[#C9A227] text-[#0B1220] text-xs font-bold whitespace-nowrap shrink-0"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          WhatsApp
        </a>
      </div>

      {/* FULL-SCREEN LIGHTBOX MODAL */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] bg-[#04070F]/96 backdrop-blur-md flex flex-col"
            onClick={() => setLightboxOpen(false)}
          >
            <div
              className="flex items-center justify-between px-4 sm:px-8 py-4 text-white border-b border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{property.title}</p>
                <p className="text-xs text-slate-400 tabular-nums">
                  Foto {activeImageIndex + 1} de {galleryImages.length}
                </p>
              </div>
              <button
                onClick={() => setLightboxOpen(false)}
                aria-label="Fechar galeria"
                className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              className="flex-1 relative flex items-center justify-center p-4 sm:p-8 min-h-0"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={galleryImages[activeImageIndex]}
                alt={`${property.title} — Foto ${activeImageIndex + 1}`}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-full object-contain rounded-lg select-none"
              />

              {galleryImages.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setActiveImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
                    }
                    className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-[#0B1220]/80 hover:bg-[#0B1220] text-white border border-white/15 transition-colors"
                    aria-label="Foto anterior"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    onClick={() => setActiveImageIndex((prev) => (prev + 1) % galleryImages.length)}
                    className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-[#0B1220]/80 hover:bg-[#0B1220] text-white border border-white/15 transition-colors"
                    aria-label="Próxima foto"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { PropertyCard } from '../components/PropertyCard';
import { FinancingSimulator } from '../components/FinancingSimulator';
import { SmartMatchingFinder } from '../components/SmartMatchingFinder';
import { Property, LeadInterest, ClientProfile, PROPERTY_TYPE_OPTIONS } from '../types';
import { formatPriceBRL } from '../lib/format';
import { calculateSmartMatches } from '../lib/smartMatch';
import { GOLDVILLE_ASSETS, GOLDVILLE_INSTAGRAM_URL } from '../lib/seedData';
import {
  ShieldCheck,
  Award,
  ArrowRight,
  MessageCircle,
  Home,
  MapPin,
  TrendingUp,
  Users,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Play,
  Pause,
  Instagram,
  Phone,
  Mail,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { NumberTicker } from '../components/ui/NumberTicker';

interface HomePageProps {
  navigate: (route: string) => void;
  onOpenLeadModal: (property?: Property, defaultInterest?: LeadInterest) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ navigate, onOpenLeadModal }) => {
  const { settings, properties, developments } = useSettings();

  const [profile, setProfile] = useState<ClientProfile>({});
  const [showTechnicalFilters, setShowTechnicalFilters] = useState<boolean>(false);
  const [techPurpose, setTechPurpose] = useState<string>('todos');
  const [techType, setTechType] = useState<string>('todos');
  const [techMinArea, setTechMinArea] = useState<number>(0);

  const resultsRef = useRef<HTMLDivElement>(null);

  const handleUpdateProfile = (updated: Partial<ClientProfile>) => {
    setProfile((prev) => ({ ...prev, ...updated }));
  };

  const handleResetProfile = () => {
    setProfile({});
    setTechPurpose('todos');
    setTechType('todos');
    setTechMinArea(0);
  };

  const scrollToResults = () => {
    resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const { results: smartMatchedResults, personalizedSummary } = useMemo(() => {
    return calculateSmartMatches(properties, profile);
  }, [properties, profile]);

  const displayProperties = useMemo(() => {
    return smartMatchedResults.filter((item) => {
      const p = item.property;
      if (techPurpose !== 'todos' && p.negotiationType !== techPurpose) return false;
      if (techType !== 'todos' && p.propertyType !== techType) return false;
      if (techMinArea > 0 && p.area < techMinArea) return false;
      return true;
    });
  }, [smartMatchedResults, techPurpose, techType, techMinArea]);

  // Hero property photo slideshow with smooth transitions
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(true);

  const heroSlides = useMemo(() => {
    const list: { id: string; image: string; title: string; subtitle: string }[] = [];

    properties.forEach((prop) => {
      const img = prop.mainImage || (prop.gallery && prop.gallery[0]);
      if (img && list.length < 8) {
        list.push({
          id: `prop-${prop.id}`,
          image: img,
          title: prop.title,
          subtitle: `${prop.neighborhood}, ${prop.city}`,
        });
      }
    });

    if (list.length === 0) {
      list.push(
        {
          id: 'gv-fb-1',
          image: GOLDVILLE_ASSETS.logisticsComplex,
          title: 'Condomínios Logísticos AAA — Eixo Castello Branco',
          subtitle: 'Tamboré, Barueri - SP',
        },
        {
          id: 'gv-fb-2',
          image: GOLDVILLE_ASSETS.industrialWarehouse,
          title: 'Galpões Industriais de Pé-Direito Elevado',
          subtitle: 'Barueri e Osasco - SP',
        },
        {
          id: 'gv-fb-3',
          image: GOLDVILLE_ASSETS.corporateBuilding,
          title: 'Edifícios e Lajes Corporativas',
          subtitle: 'Alphaville e Bethaville, Barueri - SP',
        },
        {
          id: 'gv-fb-4',
          image: GOLDVILLE_ASSETS.industrialLand,
          title: 'Áreas Industriais e Projetos Built-to-Suit',
          subtitle: 'Rodoanel e Rodovia Castello Branco',
        }
      );
    }

    return list;
  }, [properties]);

  useEffect(() => {
    if (!isAutoPlaying || heroSlides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [isAutoPlaying, heroSlides.length]);

  const currentSlideData = heroSlides[currentSlide] || heroSlides[0];
  const cleanWhatsapp = (settings.whatsapp || '5511940061001').replace(/\D/g, '');
  const directWhatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    'Olá, Edson! Acessei o site da Gold Ville Imóveis e gostaria de atendimento consultivo.'
  )}`;
  const instagramUrl = settings.instagramUrl || GOLDVILLE_INSTAGRAM_URL;

  const operatingRegions = [
    { city: 'Barueri', detail: 'Alphaville, Tamboré, Bethaville e Centro' },
    { city: 'Osasco', detail: 'Presidente Altino e acesso às Marginais' },
    { city: 'Jandira & Itapevi', detail: 'Eixo Rodovia Presidente Castello Branco' },
    { city: 'Cotia & Carapicuíba', detail: 'Rodoanel Mário Covas e Raposo Tavares' },
    { city: 'Santana de Parnaíba', detail: 'Polos empresariais e residenciais' },
    { city: 'Jundiaí & Região', detail: 'Corredor industrial Anhanguera-Bandeirantes' },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#0F172A]">
      {/* 1. HERO WITH SMOOTH PROPERTY PHOTO SLIDESHOW & CONSULTATIVE SEARCH */}
      <section className="relative pt-14 pb-20 px-4 sm:px-6 lg:px-8 bg-[#070D19] text-white overflow-hidden">
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
          <AnimatePresence mode="sync">
            {currentSlideData && (
              <motion.div
                key={currentSlideData.id}
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1.0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 w-full h-full"
              >
                <img
                  src={currentSlideData.image}
                  alt={currentSlideData.title}
                  referrerPolicy="no-referrer"
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="absolute inset-0 bg-gradient-to-b from-[#070D19]/88 via-[#070D19]/75 to-[#070D19]/96" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#F8F9FB] to-transparent z-10" />
        </div>

        <div className="max-w-5xl mx-auto relative z-10 text-center space-y-5 mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] font-semibold">
            {settings.commercialName || 'Gold Ville Imóveis'} · Desde 1988 · {settings.creci || 'CRECI-SP 69.322'}
          </p>

          <h1 className="font-editorial text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.12] text-balance max-w-4xl mx-auto">
            {settings.heroTitle || 'Galpões, Áreas Industriais e Imóveis sob Medida para a Sua Operação'}
          </h1>

          <p className="text-sm sm:text-lg text-slate-200 max-w-2xl mx-auto leading-relaxed font-light">
            {settings.heroSubtitle ||
              'Mais de 35 anos conectando empresas, investidores e famílias às melhores oportunidades em Barueri, Alphaville, Osasco e eixo Rodovia Castello Branco.'}
          </p>

          {heroSlides.length > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <span className="text-xs text-slate-200 max-w-xs truncate">
                {currentSlideData?.title} · <span className="text-[#D4AF37]">{currentSlideData?.subtitle}</span>
              </span>

              <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#070D19]/70 border border-white/15">
                <button
                  type="button"
                  onClick={() => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
                  aria-label="Foto anterior"
                  className="p-1 text-slate-300 hover:text-white transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] text-slate-300 px-1 tabular-nums">
                  {currentSlide + 1}/{heroSlides.length}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentSlide((prev) => (prev + 1) % heroSlides.length)}
                  aria-label="Próxima foto"
                  className="p-1 text-slate-300 hover:text-white transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsAutoPlaying((prev) => !prev)}
                  aria-label={isAutoPlaying ? 'Pausar apresentação' : 'Continuar apresentação'}
                  className="p-1 text-[#D4AF37] hover:text-white transition-colors"
                >
                  {isAutoPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Central Client-Centric Search Engine */}
        <div className="relative z-20">
          <SmartMatchingFinder
            profile={profile}
            onChangeProfile={handleUpdateProfile}
            onReset={handleResetProfile}
            totalMatches={displayProperties.length}
            onScrollToResults={scrollToResults}
          />
        </div>
      </section>

      {/* 2. CREDIBILITY STRIP */}
      <section className="py-12 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            <div>
              <span className="font-editorial text-3xl sm:text-4xl font-bold text-[#0B1220] block tabular-nums">
                1988
              </span>
              <span className="text-xs uppercase tracking-wider text-slate-500 font-medium mt-1 block">
                Atuação desde
              </span>
            </div>
            <div>
              <span className="font-editorial text-3xl sm:text-4xl font-bold text-[#0B1220] block tabular-nums">
                <NumberTicker value={35} />+
              </span>
              <span className="text-xs uppercase tracking-wider text-slate-500 font-medium mt-1 block">
                Anos de Mercado
              </span>
            </div>
            <div>
              <span className="font-editorial text-3xl sm:text-4xl font-bold text-[#0B1220] block tabular-nums">
                <NumberTicker value={properties.length > 0 ? properties.length : 6} />
              </span>
              <span className="text-xs uppercase tracking-wider text-slate-500 font-medium mt-1 block">
                Oportunidades Ativas
              </span>
            </div>
            <div>
              <span className="font-editorial text-3xl sm:text-4xl font-bold text-[#0B1220] block tabular-nums">
                69.322
              </span>
              <span className="text-xs uppercase tracking-wider text-slate-500 font-medium mt-1 block">
                CRECI-SP Oficial
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MATCHING RESULTS GRID */}
      <section ref={resultsRef} className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-10 border-b border-slate-200">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#9A7A12] block">
              Portfólio Gold Ville Imóveis
            </span>
            <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#0B1220]">
              {personalizedSummary}
            </h2>
            <p className="text-sm text-slate-500 tabular-nums">
              {displayProperties.length} {displayProperties.length === 1 ? 'imóvel selecionado' : 'imóveis selecionados'} por aderência.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setShowTechnicalFilters(!showTechnicalFilters)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-white hover:bg-slate-50 text-xs font-semibold text-[#0B1220] border border-slate-300 transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#C9A227]" />
              <span>{showTechnicalFilters ? 'Ocultar filtros' : 'Filtros técnicos'}</span>
            </button>
            <button
              onClick={() => navigate('/imoveis')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#0B1220] hover:bg-[#111B2E] text-white text-xs font-semibold transition-colors"
            >
              <span>Ver catálogo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {showTechnicalFilters && (
          <div className="bg-white rounded-xl p-5 mb-8 border border-slate-200 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Refinamento técnico opcional</span>
              <button
                onClick={() => {
                  setTechPurpose('todos');
                  setTechType('todos');
                  setTechMinArea(0);
                }}
                className="text-slate-500 hover:text-[#0B1220] underline"
              >
                Limpar
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <select
                value={techPurpose}
                onChange={(e) => setTechPurpose(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-xs text-[#0F172A] outline-none focus:border-[#0B1220]"
              >
                <option value="todos">Todas as finalidades</option>
                <option value="aluguel">Locação</option>
                <option value="venda">Venda</option>
                <option value="lancamento">Lançamentos</option>
              </select>

              <select
                value={techType}
                onChange={(e) => setTechType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-xs text-[#0F172A] outline-none focus:border-[#0B1220]"
              >
                <option value="todos">Todos os tipos</option>
                {PROPERTY_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.pluralLabel}
                  </option>
                ))}
              </select>

              <select
                value={techMinArea}
                onChange={(e) => setTechMinArea(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-xs text-[#0F172A] outline-none focus:border-[#0B1220]"
              >
                <option value={0}>Qualquer metragem</option>
                <option value={500}>A partir de 500 m²</option>
                <option value={2000}>A partir de 2.000 m²</option>
                <option value={5000}>A partir de 5.000 m²</option>
                <option value={10000}>A partir de 10.000 m²</option>
              </select>
            </div>
          </div>
        )}

        {displayProperties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {displayProperties.map((item) => (
              <PropertyCard
                key={item.property.id}
                property={item.property}
                matchScore={item.score}
                badgeLabel={item.badgeLabel}
                matchReason={item.matchReason}
                onSelect={(slug) => navigate(`/imovel/${slug}`)}
                onOpenLeadModal={(p) => onOpenLeadModal(p, 'visita')}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center max-w-lg mx-auto space-y-4">
            <Home className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="font-editorial text-xl font-bold text-[#0B1220]">
              Nenhuma opção corresponde aos filtros atuais
            </h3>
            <p className="text-sm text-slate-600">
              Restaure os filtros ou fale diretamente com Edson Ferreira para captação sob medida.
            </p>
            <button
              onClick={handleResetProfile}
              className="px-5 py-2.5 rounded-md bg-[#0B1220] text-[#D4AF37] font-semibold text-xs uppercase tracking-wider"
            >
              Ver todo o portfólio
            </button>
          </div>
        )}
      </section>

      {/* 4. REGIONS OF OPERATION (Barueri / Castello Branco / Rodoanel) */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#9A7A12] block mb-2">
              Área de Atuação
            </span>
            <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#0B1220]">
              Presença consolidada na Zona Oeste e eixo Castello Branco
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {operatingRegions.map((item) => (
              <button
                key={item.city}
                onClick={() => {
                  handleUpdateProfile({ freeTextQuery: item.city.split(' ')[0] });
                  scrollToResults();
                }}
                className="p-6 rounded-lg bg-[#F8F9FB] border border-slate-200 hover:border-[#C9A227] text-left transition-colors group"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-editorial text-xl font-bold text-[#0B1220] group-hover:text-[#9A7A12] transition-colors">
                    {item.city}
                  </span>
                  <MapPin className="w-4 h-4 text-[#C9A227]" />
                </div>
                <p className="text-xs text-slate-600">{item.detail}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 5. DEVELOPMENTS / EMPREENDIMENTOS */}
      {developments.length > 0 && (
        <section className="py-20 bg-[#0B1220] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div>
                <span className="text-[#D4AF37] text-xs uppercase tracking-widest font-semibold block mb-2">
                  Condomínios Logísticos & Corporativos
                </span>
                <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-white">
                  Empreendimentos em Destaque
                </h2>
              </div>
              <button
                onClick={() => navigate('/lancamentos')}
                className="inline-flex items-center gap-2 text-[#D4AF37] hover:text-[#E5C86B] text-sm font-semibold self-start md:self-auto"
              >
                <span>Ver todos</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {developments.slice(0, 2).map((dev) => (
                <div
                  key={dev.id}
                  className="rounded-xl overflow-hidden border border-[#1E293B] bg-[#111B2E] flex flex-col justify-between"
                >
                  <div className="relative h-64 sm:h-72 overflow-hidden bg-[#070D19]">
                    <img
                      src={dev.images?.[0] || GOLDVILLE_ASSETS.logisticsComplex}
                      alt={dev.name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111B2E] via-[#070D19]/30 to-transparent" />
                    <span className="absolute bottom-4 left-5 text-xs text-slate-200">
                      {dev.status === 'lancamento' ? 'Lançamento' : dev.status === 'em_obras' ? 'Em obras' : 'Pronto'} · {dev.neighborhood}, {dev.city}
                    </span>
                  </div>

                  <div className="p-6 sm:p-8 space-y-4">
                    <h3 className="font-editorial text-2xl font-bold text-white">{dev.name}</h3>
                    <p className="text-sm text-slate-300 line-clamp-2 leading-relaxed">{dev.description}</p>
                    <p className="text-xs text-[#D4AF37] font-medium">{dev.typologies}</p>

                    <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#1E293B]">
                      <div className="tabular-nums">
                        <span className="text-[11px] text-slate-400 uppercase tracking-wider block">
                          {dev.maxPrice && dev.maxPrice > dev.minPrice ? 'Faixa de valores' : 'A partir de'}
                        </span>
                        <span className="font-editorial text-lg font-bold text-white">
                          {formatPriceBRL(dev.minPrice)}
                          {dev.maxPrice && dev.maxPrice > dev.minPrice ? ` até ${formatPriceBRL(dev.maxPrice)}` : ''}
                        </span>
                      </div>
                      <button
                        onClick={() => onOpenLeadModal(undefined, 'visita')}
                        className="px-4 py-2.5 rounded-md bg-[#C9A227] hover:bg-[#D4AF37] text-[#0B1220] font-bold text-xs uppercase tracking-wider transition-colors"
                      >
                        Solicitar apresentação
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. FOUNDER PROFILE — EDSON FERREIRA */}
      <section className="py-20 bg-[#F8F9FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-xl overflow-hidden border border-[#C9A227]/25 bg-[#0B1220] aspect-square max-w-[460px] mx-auto flex items-center justify-center p-10 sm:p-14 shadow-lg">
                <img
                  src={settings.logoUrl || GOLDVILLE_ASSETS.logo}
                  alt={settings.commercialName || 'Gold Ville Imóveis'}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-[#9A7A12] block mb-2">
                  {settings.brokerName || 'Edson Ferreira'} · {settings.creci || 'CRECI-SP 69.322'}
                </span>
                <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0B1220] leading-tight">
                  Tradição desde 1988 em negócios industriais, logísticos e corporativos
                </h2>
              </div>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {settings.aboutExperience}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="flex items-start gap-3 p-4 rounded-lg bg-white border border-slate-200">
                  <ShieldCheck className="w-5 h-5 text-[#C9A227] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-[#0B1220]">Segurança Jurídica</h4>
                    <p className="text-xs text-slate-500">Análise de zoneamento, matrícula e regularização documental.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 rounded-lg bg-white border border-slate-200">
                  <Award className="w-5 h-5 text-[#C9A227] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-[#0B1220]">Especialista em Galpões</h4>
                    <p className="text-xs text-slate-500">Leitura técnica de pé-direito, piso, docas e pátio de manobra.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 rounded-lg bg-white border border-slate-200">
                  <Users className="w-5 h-5 text-[#C9A227] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-[#0B1220]">Atendimento Direto</h4>
                    <p className="text-xs text-slate-500">Negociação direta com Edson Ferreira sem intermediários.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 rounded-lg bg-white border border-slate-200">
                  <TrendingUp className="w-5 h-5 text-[#C9A227] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-[#0B1220]">Eixo Castello Branco</h4>
                    <p className="text-xs text-slate-500">Domínio regional de Barueri, Alphaville, Osasco e Rodoanel.</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={directWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#C9A227] hover:bg-[#D4AF37] text-[#0B1220] font-bold px-5 py-3 rounded-md text-xs uppercase tracking-wider transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp (11) 94006-1001</span>
                </a>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-white hover:bg-slate-100 border border-slate-300 text-[#0B1220] font-semibold px-5 py-3 rounded-md text-xs uppercase tracking-wider transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                  <span>@goldvilleimoveis</span>
                </a>
                <button
                  onClick={() => navigate('/sobre')}
                  className="px-5 py-3 rounded-md text-[#0B1220] hover:text-[#9A7A12] text-xs uppercase tracking-wider font-semibold transition-colors"
                >
                  Conhecer trajetória →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FINANCING SIMULATOR */}
      <section className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FinancingSimulator />
        </div>
      </section>

      {/* 8. FINAL CONTACT BAND */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-[#0B1220] rounded-xl p-8 sm:p-12 text-white border border-[#1E293B] flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#D4AF37] block">
              Sede em Barueri · Centro / Bethaville
            </span>
            <h3 className="font-editorial text-2xl sm:text-4xl font-bold leading-tight">
              Fale diretamente com a Gold Ville Imóveis
            </h3>
            <p className="text-sm text-slate-300">
              {settings.address || 'Rua Adelino Cardana, 293, Sala 1313 — Centro / Bethaville, Barueri - SP, CEP 06401-147'}
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300 pt-1 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#D4AF37]" />
                (11) 94006-1001 · (11) 99119-3000
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#D4AF37]" />
                {settings.email || 'edson@galpao.net'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={directWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#C9A227] hover:bg-[#D4AF37] text-[#0B1220] font-bold px-6 py-3.5 rounded-md text-xs uppercase tracking-wider transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chamar no WhatsApp</span>
            </a>
            <button
              onClick={() => navigate('/contato')}
              className="px-6 py-3.5 rounded-md bg-white/10 hover:bg-white/20 text-white text-xs uppercase tracking-wider font-semibold transition-colors"
            >
              Ver contatos
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

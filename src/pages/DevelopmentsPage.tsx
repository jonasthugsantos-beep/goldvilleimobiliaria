import React, { useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { LeadInterest } from '../types';
import { formatPriceBRL } from '../lib/format';
import { GOLDVILLE_ASSETS } from '../lib/seedData';
import { MapPin, MessageCircle, Film, Play, X, FileText, CheckCircle2 } from 'lucide-react';

interface DevelopmentsPageProps {
  navigate: (route: string) => void;
  onOpenLeadModal: (property?: any, defaultInterest?: LeadInterest) => void;
}

export const DevelopmentsPage: React.FC<DevelopmentsPageProps> = ({ onOpenLeadModal }) => {
  const { developments, settings } = useSettings();
  const [selectedStatus, setSelectedStatus] = useState<string>('todos');
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);
  const [activeImgIndex, setActiveImgIndex] = useState<Record<string, number>>({});

  const cleanWhatsapp = (settings.whatsapp || '5511940061001').replace(/\D/g, '');

  const filteredDevelopments = developments.filter((dev) => {
    if (!dev.published) return false;
    if (selectedStatus !== 'todos' && dev.status !== selectedStatus) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#0F172A]">
      {activeVideoUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070D19]/85 backdrop-blur-sm">
          <div className="relative w-full max-w-4xl bg-black rounded-xl overflow-hidden border border-[#1E293B] shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-[#1E293B] bg-[#0B1220]">
              <span className="font-editorial text-sm font-bold text-[#D4AF37] flex items-center gap-2">
                <Film className="w-4 h-4" />
                <span>Vídeo do Empreendimento</span>
              </span>
              <button
                onClick={() => setActiveVideoUrl(null)}
                className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white"
                title="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-black flex items-center justify-center min-h-[340px]">
              {activeVideoUrl.match(/\.(mp4|webm|mov|ogg)($|\?)/i) ||
              activeVideoUrl.startsWith('data:video') ||
              activeVideoUrl.includes('blob.vercel-storage.com') ? (
                <video src={activeVideoUrl} controls autoPlay className="w-full max-h-[70vh] rounded" />
              ) : (
                <iframe
                  src={activeVideoUrl.replace('watch?v=', 'embed/')}
                  title="Tour Vídeo"
                  allowFullScreen
                  className="w-full h-[440px] rounded"
                />
              )}
            </div>
          </div>
        </div>
      )}

      <section className="bg-[#0B1220] text-white py-16 px-4 sm:px-6 lg:px-8 border-b border-[#1E293B]">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <span className="text-[#D4AF37] text-xs uppercase tracking-[0.2em] font-semibold block">
            Gold Ville Imóveis · Condomínios & Lançamentos
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-white tracking-tight">
            Empreendimentos
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Condomínios logísticos, polos corporativos e lançamentos selecionados com assessoria direta de Edson Ferreira (CRECI-SP 69.322).
          </p>

          <div className="flex items-center justify-center gap-2 pt-3 flex-wrap">
            {[
              { id: 'todos', label: 'Todos' },
              { id: 'lancamento', label: 'Lançamentos' },
              { id: 'em_obras', label: 'Em obras' },
              { id: 'pronto', label: 'Prontos' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedStatus(tab.id)}
                className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
                  selectedStatus === tab.id
                    ? 'bg-[#C9A227] text-[#0B1220] font-bold'
                    : 'bg-[#111B2E] text-slate-300 hover:text-white border border-[#1E293B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {filteredDevelopments.map((dev) => {
          const currentImgIdx = activeImgIndex[dev.id] || 0;
          const currentImg = dev.images?.[currentImgIdx] || dev.images?.[0] || GOLDVILLE_ASSETS.logisticsComplex;
          const hasVideo = Boolean(dev.videoUrl || (dev.videos && dev.videos.length > 0));
          const devWhatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
            `Olá, Edson! Gostaria de receber a apresentação do empreendimento "${dev.name}" na Gold Ville Imóveis.`
          )}`;

          return (
            <div
              key={dev.id}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-sm"
            >
              <div className="lg:col-span-5 flex flex-col bg-[#0B1220]">
                <div className="relative min-h-[280px] lg:h-[360px] overflow-hidden flex-1">
                  <img
                    src={currentImg}
                    alt={dev.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070D19]/70 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 text-xs text-white font-medium">
                    {dev.status === 'lancamento' ? 'Lançamento' : dev.status === 'em_obras' ? 'Em obras' : 'Pronto'}
                    {dev.images && dev.images.length > 1 ? ` · ${currentImgIdx + 1}/${dev.images.length}` : ''}
                  </span>

                  {hasVideo && (
                    <button
                      type="button"
                      onClick={() => setActiveVideoUrl(dev.videoUrl || dev.videos?.[0] || null)}
                      className="absolute bottom-3 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#C9A227] text-[#0B1220] text-xs font-bold"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Vídeo</span>
                    </button>
                  )}
                </div>

                {dev.images && dev.images.length > 1 && (
                  <div className="p-2.5 bg-[#070D19] flex items-center gap-2 overflow-x-auto no-scrollbar">
                    {dev.images.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveImgIndex((prev) => ({ ...prev, [dev.id]: idx }))}
                        className={`w-16 h-12 rounded overflow-hidden shrink-0 border-2 ${
                          currentImgIdx === idx ? 'border-[#C9A227]' : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-1.5 text-xs text-[#9A7A12] uppercase tracking-wider font-semibold">
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>
                      {dev.neighborhood}, {dev.city} · {dev.developer}
                    </span>
                  </div>

                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B1220]">{dev.name}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{dev.description}</p>

                  {dev.typologies && (
                    <div className="p-3.5 rounded-lg bg-[#F8F9FB] border border-slate-200 text-xs text-slate-700">
                      <span className="font-semibold text-[#0B1220] uppercase tracking-wider block mb-0.5">
                        Configurações / Tipologias
                      </span>
                      {dev.typologies}
                    </div>
                  )}

                  {dev.features && dev.features.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                      {dev.features.map((feat, i) => (
                        <div key={i} className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#C9A227] shrink-0" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {dev.attachments && dev.attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {dev.attachments.map((att, i) => (
                        <a
                          key={i}
                          href={att.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F8F9FB] hover:border-[#C9A227] border border-slate-200 text-[#0B1220] text-xs font-medium"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#C9A227]" />
                          <span className="truncate max-w-[180px]">{att.name}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="tabular-nums">
                    <span className="text-[11px] uppercase tracking-wider text-slate-500 block">
                      {dev.maxPrice && dev.maxPrice > dev.minPrice ? 'Faixa de valores' : 'A partir de'}
                    </span>
                    <span className="font-editorial text-xl font-bold text-[#0B1220]">
                      {formatPriceBRL(dev.minPrice)}
                      {dev.maxPrice && dev.maxPrice > dev.minPrice ? ` até ${formatPriceBRL(dev.maxPrice)}` : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <a
                      href={devWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#C9A227] hover:bg-[#D4AF37] text-[#0B1220] text-xs font-bold uppercase tracking-wider transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp</span>
                    </a>
                    <button
                      onClick={() => onOpenLeadModal(undefined, 'visita')}
                      className="px-4 py-2.5 rounded-md bg-[#0B1220] hover:bg-[#111B2E] text-white font-semibold text-xs uppercase tracking-wider transition-colors"
                    >
                      Agendar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

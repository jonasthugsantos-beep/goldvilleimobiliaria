import React, { useState } from 'react';
import { Property, PROPERTY_TYPE_LABELS } from '../types';
import { formatPriceBRL } from '../lib/format';
import { useSettings } from '../contexts/SettingsContext';
import { Bed, Bath, Car, Maximize2, MapPin, MessageCircle, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { trackEvent } from '../lib/analytics';
import { GOLDVILLE_ASSETS } from '../lib/seedData';

interface PropertyCardProps {
  property: Property;
  onSelect: (slug: string) => void;
  onOpenLeadModal?: (property: Property) => void;
  matchScore?: number;
  matchReason?: string;
  badgeLabel?: string;
  keyHighlights?: string[];
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onSelect,
  matchScore,
  matchReason,
  badgeLabel,
}) => {
  const { settings } = useSettings();
  const [imgError, setImgError] = useState(false);

  const formatPrice = (val: number, type: Property['negotiationType']) => {
    const formatted = formatPriceBRL(val);
    return type === 'aluguel' ? `${formatted} /mês` : formatted;
  };

  const cleanWhatsapp = (settings.whatsapp || '5511940061001').replace(/\D/g, '');
  const directWhatsappText = `Olá, Edson! Gostaria de informações sobre "${property.title}" (Cód: ${property.code}) no site da Gold Ville Imóveis.`;
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(directWhatsappText)}`;

  const handleCardClick = () => {
    trackEvent('property_view', {
      targetId: property.id,
      targetTitle: property.title,
    });
    onSelect(property.slug);
  };

  const typeLabel = PROPERTY_TYPE_LABELS[property.propertyType] || property.propertyType;
  const negLabel =
    property.negotiationType === 'venda'
      ? 'Venda'
      : property.negotiationType === 'aluguel'
      ? 'Locação'
      : 'Lançamento';

  const imgSrc = !imgError && property.mainImage ? property.mainImage : GOLDVILLE_ASSETS.logisticsComplex;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35 }}
      className="h-full"
    >
      <article className="group bg-white rounded-xl overflow-hidden border border-slate-200 hover:border-[#C9A227]/70 hover:shadow-xl transition-all duration-300 flex flex-col h-full">
        {/* Clean visual container */}
        <div
          onClick={handleCardClick}
          className="relative aspect-[16/10] overflow-hidden bg-[#0B1220] cursor-pointer"
        >
          <img
            src={imgSrc}
            alt={property.title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            loading="lazy"
            decoding="async"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#070D19]/90 via-[#070D19]/15 to-transparent" />

          {/* Price & code anchored cleanly on image bottom */}
          <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-slate-300 block">
                {property.negotiationType === 'aluguel' ? 'Locação' : 'Venda'}
              </span>
              <span className="text-xl font-bold font-editorial tracking-tight tabular-nums">
                {formatPrice(property.price, property.negotiationType)}
              </span>
            </div>
            <span className="text-[11px] font-mono text-slate-200 tabular-nums">
              {property.code}
            </span>
          </div>
        </div>

        {/* Content body — zero-pill static metadata */}
        <div className="p-5 flex flex-col flex-1 justify-between space-y-4">
          <div className="space-y-2.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold flex items-center gap-1.5 flex-wrap">
              <span className="text-[#9A7A12]">{typeLabel}</span>
              <span className="text-slate-300">·</span>
              <span>{negLabel}</span>
              {matchScore && matchScore > 0 && (
                <>
                  <span className="text-slate-300">·</span>
                  <span className="text-[#0B1220] tabular-nums">{badgeLabel || `${matchScore}% aderente`}</span>
                </>
              )}
            </div>

            <h3
              onClick={handleCardClick}
              className="text-lg font-bold text-[#0B1220] hover:text-[#9A7A12] transition-colors cursor-pointer font-editorial line-clamp-2 leading-snug"
            >
              {property.title}
            </h3>

            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-[#C9A227] shrink-0" />
              <span className="truncate">
                {property.neighborhood}, {property.city} - {property.state || 'SP'}
              </span>
            </div>

            {matchReason && (
              <p className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-slate-100">
                {matchReason}
              </p>
            )}

            {/* Clean unboxed spec strip with · separators */}
            <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 text-xs text-slate-600 pt-2 border-t border-slate-100 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
                <strong className="font-semibold text-[#0B1220]">
                  {Number(property.area || 0).toLocaleString('pt-BR')} m²
                </strong>
              </span>
              {property.builtArea && property.builtArea > 0 && property.builtArea !== property.area && (
                <>
                  <span className="text-slate-300">·</span>
                  <span>{Number(property.builtArea).toLocaleString('pt-BR')} m² constr.</span>
                </>
              )}
              {property.bedrooms > 0 && (
                <>
                  <span className="text-slate-300">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Bed className="w-3.5 h-3.5 text-slate-400" />
                    {property.bedrooms} {property.bedrooms === 1 ? 'quarto' : 'quartos'}
                  </span>
                </>
              )}
              {property.bathrooms > 0 && (
                <>
                  <span className="text-slate-300">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Bath className="w-3.5 h-3.5 text-slate-400" />
                    {property.bathrooms} banh.
                  </span>
                </>
              )}
              {property.parkingSpots > 0 && (
                <>
                  <span className="text-slate-300">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Car className="w-3.5 h-3.5 text-slate-400" />
                    {property.parkingSpots} {property.parkingSpots === 1 ? 'vaga' : 'vagas'}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-100 mt-auto">
            <button
              onClick={handleCardClick}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-[#0B1220] bg-slate-100 hover:bg-[#0B1220] hover:text-white rounded-md transition-colors group/btn"
            >
              <span>Ver detalhes</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', { targetId: property.id, targetTitle: property.title })}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-[#0B1220] bg-[#C9A227] hover:bg-[#D4AF37] rounded-md transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </article>
    </motion.div>
  );
};

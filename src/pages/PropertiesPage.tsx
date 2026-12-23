import React, { useState, useMemo, useEffect } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { PropertyCard } from '../components/PropertyCard';
import { Property, PropertyType, NegotiationType, ClientProfile, PROPERTY_TYPE_OPTIONS } from '../types';
import { calculateSmartMatches } from '../lib/smartMatch';
import { Search, RotateCcw, Home } from 'lucide-react';

interface PropertiesPageProps {
  navigate: (route: string) => void;
  onOpenLeadModal: (property?: Property) => void;
}

export const PropertiesPage: React.FC<PropertiesPageProps> = ({ navigate, onOpenLeadModal }) => {
  const { properties } = useSettings();

  const queryParams = new URLSearchParams(window.location.search);
  const initialPurpose = (queryParams.get('finalidade') as NegotiationType) || 'todos';
  const initialType = (queryParams.get('tipo') as PropertyType) || 'todos';
  const initialSearch = queryParams.get('busca') || '';

  const [profile, setProfile] = useState<ClientProfile>({
    freeTextQuery: initialSearch,
    negotiationType: initialPurpose,
  });

  const [purpose, setPurpose] = useState<string>(initialPurpose);
  const [propertyType, setPropertyType] = useState<string>(initialType);
  const [searchTerm, setSearchTerm] = useState<string>(initialSearch);
  const [minArea, setMinArea] = useState<number>(0);
  const [sortBy, setSortBy] = useState<string>('matching');

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get('finalidade')) {
      setPurpose(q.get('finalidade')!);
      setProfile((prev) => ({ ...prev, negotiationType: q.get('finalidade') as any }));
    }
    if (q.get('tipo')) setPropertyType(q.get('tipo')!);
    if (q.get('busca')) {
      setSearchTerm(q.get('busca')!);
      setProfile((prev) => ({ ...prev, freeTextQuery: q.get('busca')! }));
    }
  }, []);

  const handleUpdateProfile = (updated: Partial<ClientProfile>) => {
    setProfile((prev) => ({ ...prev, ...updated }));
  };

  const resetFilters = () => {
    setPurpose('todos');
    setPropertyType('todos');
    setSearchTerm('');
    setMinArea(0);
    setSortBy('matching');
    setProfile({});
  };

  const { results: smartMatchedResults, personalizedSummary } = useMemo(() => {
    const activeProfile: ClientProfile = {
      ...profile,
      freeTextQuery: searchTerm,
      negotiationType: purpose !== 'todos' ? (purpose as any) : undefined,
    };
    return calculateSmartMatches(properties, activeProfile);
  }, [properties, profile, searchTerm, purpose]);

  const finalFilteredResults = useMemo(() => {
    return smartMatchedResults
      .filter((item) => {
        const p = item.property;
        if (propertyType !== 'todos' && p.propertyType !== propertyType) return false;
        if (minArea > 0 && p.area < minArea) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'matching') return b.score - a.score;
        if (sortBy === 'preco_desc') return b.property.price - a.property.price;
        if (sortBy === 'preco_asc') return a.property.price - b.property.price;
        if (sortBy === 'area_desc') return b.property.area - a.property.area;
        if (sortBy === 'recentes') {
          return new Date(b.property.createdAt).getTime() - new Date(a.property.createdAt).getTime();
        }
        return 0;
      });
  }, [smartMatchedResults, propertyType, minArea, sortBy]);

  const quickChips = [
    { label: 'Galpões', apply: () => setPropertyType(propertyType === 'galpao' ? 'todos' : 'galpao'), active: propertyType === 'galpao' },
    { label: 'Comerciais', apply: () => setPropertyType(propertyType === 'comercial' ? 'todos' : 'comercial'), active: propertyType === 'comercial' },
    { label: 'Terrenos / Áreas', apply: () => setPropertyType(propertyType === 'terreno' ? 'todos' : 'terreno'), active: propertyType === 'terreno' },
    { label: 'Casas', apply: () => setPropertyType(propertyType === 'casa' ? 'todos' : 'casa'), active: propertyType === 'casa' },
    { label: 'Castello Branco', apply: () => setSearchTerm(searchTerm === 'Castello' ? '' : 'Castello'), active: searchTerm === 'Castello' },
    { label: 'Alphaville', apply: () => setSearchTerm(searchTerm === 'Alphaville' ? '' : 'Alphaville'), active: searchTerm === 'Alphaville' },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#0F172A]">
      <section className="bg-[#0B1220] text-white py-16 px-4 sm:px-6 lg:px-8 border-b border-[#1E293B]">
        <div className="max-w-7xl mx-auto space-y-2">
          <span className="text-[#D4AF37] text-xs uppercase tracking-[0.2em] font-semibold block">
            Gold Ville Imóveis · Catálogo Completo
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-white tracking-tight">
            Galpões, Áreas e Imóveis
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            {personalizedSummary}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 mb-8 shadow-sm space-y-5">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#0B1220] uppercase tracking-wider">
              Busca por necessidade ou região
            </label>
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Ex: Galpão com docas em Barueri, prédio em Alphaville, área industrial no Rodoanel..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  handleUpdateProfile({ freeTextQuery: e.target.value });
                }}
                className="w-full pl-10 pr-20 py-3 rounded-lg bg-[#F8F9FB] border border-slate-300 text-sm text-[#0F172A] placeholder:text-slate-400 outline-none focus:border-[#0B1220]"
              />
              {searchTerm && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    handleUpdateProfile({ freeTextQuery: '' });
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-[#0B1220]"
                >
                  Limpar
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {quickChips.map((chip) => (
              <button
                key={chip.label}
                onClick={chip.apply}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                  chip.active
                    ? 'bg-[#0B1220] text-[#D4AF37] border-[#0B1220]'
                    : 'bg-[#F8F9FB] text-slate-700 border-slate-200 hover:border-[#C9A227]'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-3 border-t border-slate-100">
            <select
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-xs sm:text-sm text-[#0F172A] outline-none focus:border-[#0B1220]"
            >
              <option value="todos">Finalidade: Todas</option>
              <option value="aluguel">Locação</option>
              <option value="venda">Venda</option>
              <option value="lancamento">Lançamento</option>
            </select>

            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-xs sm:text-sm text-[#0F172A] outline-none focus:border-[#0B1220]"
            >
              <option value="todos">Tipo: Todos</option>
              {PROPERTY_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.pluralLabel}
                </option>
              ))}
            </select>

            <select
              value={minArea}
              onChange={(e) => setMinArea(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-xs sm:text-sm text-[#0F172A] outline-none focus:border-[#0B1220]"
            >
              <option value={0}>Área mínima: Qualquer</option>
              <option value={200}>200+ m²</option>
              <option value={1000}>1.000+ m²</option>
              <option value={5000}>5.000+ m²</option>
              <option value={10000}>10.000+ m²</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-xs sm:text-sm text-[#0F172A] outline-none focus:border-[#0B1220]"
            >
              <option value="matching">Relevância</option>
              <option value="area_desc">Maior área</option>
              <option value="preco_asc">Menor valor</option>
              <option value="preco_desc">Maior valor</option>
              <option value="recentes">Mais recentes</option>
            </select>

            <button
              onClick={resetFilters}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs text-slate-700 font-semibold transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpar</span>
            </button>
          </div>
        </div>

        <div className="mb-6 text-xs text-slate-500 tabular-nums">
          Exibindo <strong className="text-[#0B1220] font-semibold">{finalFilteredResults.length}</strong>{' '}
          {finalFilteredResults.length === 1 ? 'imóvel' : 'imóveis'}
        </div>

        {finalFilteredResults.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {finalFilteredResults.map((item) => (
              <PropertyCard
                key={item.property.id}
                property={item.property}
                matchScore={item.score}
                badgeLabel={item.badgeLabel}
                matchReason={item.matchReason}
                onSelect={(slug) => navigate(`/imovel/${slug}`)}
                onOpenLeadModal={(p) => onOpenLeadModal(p)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center max-w-lg mx-auto space-y-4">
            <Home className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="font-editorial text-xl font-bold text-[#0B1220]">
              Nenhum imóvel encontrado
            </h3>
            <p className="text-sm text-slate-600">
              Amplie os filtros ou fale diretamente com Edson Ferreira para captação sob medida.
            </p>
            <button
              onClick={resetFilters}
              className="px-5 py-2.5 rounded-md bg-[#0B1220] text-[#D4AF37] font-semibold text-xs uppercase tracking-wider"
            >
              Mostrar todos os imóveis
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

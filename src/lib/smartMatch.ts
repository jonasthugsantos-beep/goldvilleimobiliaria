import { Property, ClientProfile, SmartMatchResult } from '../types';

/**
 * Intelligent Client-Centric Matching Engine — Gold Ville Imóveis
 * Supports both industrial/logistics/corporate needs (galpões, docas, pé-direito,
 * Rodovia Castello Branco, Rodoanel, terrenos, lajes) and residential/lifestyle searches.
 */
export function calculateSmartMatches(
  properties: Property[],
  profile: ClientProfile
): {
  results: SmartMatchResult[];
  personalizedSummary: string;
} {
  const published = properties.filter((p) => p.published);
  if (published.length === 0) {
    return {
      results: [],
      personalizedSummary: 'Nenhum imóvel disponível no momento.',
    };
  }

  const query = (profile.freeTextQuery || '').toLowerCase().trim();
  const normalizedQuery = query.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const wantsLogistics =
    normalizedQuery.includes('galpao') ||
    normalizedQuery.includes('logistica') ||
    normalizedQuery.includes('doca') ||
    normalizedQuery.includes('pe-direito') ||
    normalizedQuery.includes('pe direito') ||
    normalizedQuery.includes('industria') ||
    normalizedQuery.includes('fabrica') ||
    normalizedQuery.includes('estoque') ||
    normalizedQuery.includes('armazem') ||
    normalizedQuery.includes('cd') ||
    normalizedQuery.includes('distribuicao') ||
    normalizedQuery.includes('castello') ||
    normalizedQuery.includes('rodoanel') ||
    normalizedQuery.includes('ponte rolante');

  const wantsCorporate =
    normalizedQuery.includes('escritorio') ||
    normalizedQuery.includes('comercial') ||
    normalizedQuery.includes('predio') ||
    normalizedQuery.includes('laje') ||
    normalizedQuery.includes('sede') ||
    normalizedQuery.includes('alphaville') ||
    normalizedQuery.includes('bethaville') ||
    normalizedQuery.includes('corporativo');

  const wantsLand =
    normalizedQuery.includes('terreno') ||
    normalizedQuery.includes('area') ||
    normalizedQuery.includes('gleba') ||
    normalizedQuery.includes('bts') ||
    normalizedQuery.includes('built-to-suit');

  const isStudent =
    profile.isStudent === true ||
    profile.lifeStage === 'estudante' ||
    normalizedQuery.includes('estudante') ||
    normalizedQuery.includes('faculdade') ||
    normalizedQuery.includes('universidade') ||
    normalizedQuery.includes('usp') ||
    normalizedQuery.includes('puc') ||
    normalizedQuery.includes('republica');

  const isFamily =
    profile.lifeStage === 'familia' ||
    profile.peopleCount === 'familia' ||
    profile.peopleCount === '5+' ||
    normalizedQuery.includes('familia') ||
    normalizedQuery.includes('filho') ||
    normalizedQuery.includes('crianca') ||
    normalizedQuery.includes('escola');

  const isCoupleOrSolo =
    profile.peopleCount === '1-2' ||
    profile.lifeStage === 'casal' ||
    profile.lifeStage === 'jovem_profissional' ||
    normalizedQuery.includes('casal') ||
    normalizedQuery.includes('sozinho') ||
    normalizedQuery.includes('studio');

  const wantsHomeOffice =
    profile.lifestyle === 'quieto_homeoffice' ||
    normalizedQuery.includes('home office') ||
    normalizedQuery.includes('silencio') ||
    normalizedQuery.includes('silencioso');

  const wantsMetro =
    profile.locationPriority === 'metro_transporte' ||
    normalizedQuery.includes('metro') ||
    normalizedQuery.includes('transporte');

  const wantsPet =
    profile.lifestyle === 'pet_friendly' ||
    normalizedQuery.includes('pet') ||
    normalizedQuery.includes('cachorro') ||
    normalizedQuery.includes('gato');

  const wantsSharing =
    profile.housingPreference === 'compartilhado' ||
    normalizedQuery.includes('dividir') ||
    normalizedQuery.includes('compartilhar');

  const scoredList = published.map((p) => {
    let score = 70;
    const reasons: string[] = [];
    const highlights: string[] = [];

    const searchableText = `${p.title} ${p.description} ${p.propertyType} ${p.features.join(' ')} ${p.neighborhood} ${p.city} ${p.address || ''}`.toLowerCase();
    const normalizedSearchable = searchableText.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    if (normalizedQuery) {
      const words = normalizedQuery.split(/\s+/).filter((w) => w.length > 2);
      let matchCount = 0;
      for (const word of words) {
        if (normalizedSearchable.includes(word)) {
          matchCount++;
          score += 5;
        }
      }
      if (matchCount > 0) {
        reasons.push('alinhado diretamente ao que você descreveu na busca');
      }
    }

    if (wantsLogistics) {
      if (p.propertyType === 'galpao') {
        score += 24;
        highlights.push('Estrutura industrial e logística pronta para operação');
        reasons.push('vocação logística com infraestrutura técnica de galpão');
      }
      if (normalizedSearchable.includes('doca') || normalizedSearchable.includes('sprinkler') || normalizedSearchable.includes('pe-direito')) {
        score += 10;
        highlights.push('Especificações operacionais (docas / pé-direito elevado)');
      }
      if (normalizedSearchable.includes('castello') || normalizedSearchable.includes('rodoanel')) {
        score += 8;
        highlights.push('Acesso estratégico à Rodovia Castello Branco / Rodoanel');
      }
    }

    if (wantsCorporate) {
      if (p.propertyType === 'comercial') {
        score += 24;
        highlights.push('Imóvel corporativo em endereço empresarial consolidado');
        reasons.push('padrão corporativo e localização estratégica para empresas');
      }
    }

    if (wantsLand) {
      if (p.propertyType === 'terreno') {
        score += 26;
        highlights.push('Área estratégica para implantação, BTS ou investimento');
        reasons.push('terreno com potencial industrial ou logístico');
      }
    }

    if (profile.lifeStage === 'investidor') {
      if (p.propertyType === 'galpao' || p.propertyType === 'terreno' || p.propertyType === 'comercial') {
        score += 15;
        highlights.push('Ativo com liquidez e forte demanda corporativa na Zona Oeste');
        reasons.push('perfil sólido para renda e valorização patrimonial');
      }
    }

    if (isStudent || profile.nearUniversity) {
      if (normalizedSearchable.includes('faculdade') || normalizedSearchable.includes('universit') || normalizedSearchable.includes('usp')) {
        score += 22;
        highlights.push('Fácil acesso a universidades e transporte');
      }
      if (p.bedrooms >= 2 && wantsSharing) score += 12;
      if (p.negotiationType === 'aluguel') score += 8;
    }

    if (isFamily) {
      if (p.bedrooms >= 3 || p.propertyType === 'casa' || p.propertyType === 'chacara' || p.propertyType === 'sitio' || p.propertyType === 'fazenda') {
        score += 22;
        highlights.push(`Espaço amplo com ${p.bedrooms} dormitórios e conforto familiar`);
        reasons.push('metragem confortável e perfil residencial para família');
      }
    }

    if (isCoupleOrSolo && p.bedrooms > 0 && p.bedrooms <= 2 && p.area <= 140) {
      score += 18;
      highlights.push('Planta prática para 1 a 2 pessoas');
    }

    if (wantsHomeOffice && (normalizedSearchable.includes('acustic') || normalizedSearchable.includes('silenc') || normalizedSearchable.includes('escritorio'))) {
      score += 16;
      highlights.push('Ambiente propício para concentração e trabalho remoto');
    }

    if (wantsMetro && (normalizedSearchable.includes('metro') || normalizedSearchable.includes('transporte'))) {
      score += 16;
      highlights.push('Boa mobilidade e acesso rápido ao transporte');
    }

    if (wantsPet && (normalizedSearchable.includes('pet') || normalizedSearchable.includes('quintal'))) {
      score += 14;
      highlights.push('Espaço adequado para pets');
    }

    if (profile.maxBudget && profile.maxBudget > 0) {
      if (p.price <= profile.maxBudget) score += 10;
      else if (p.price <= profile.maxBudget * 1.15) score += 3;
      else score -= 14;
    }

    if (profile.preferredRegion && profile.preferredRegion.trim()) {
      const reg = profile.preferredRegion.toLowerCase().trim();
      if (p.neighborhood.toLowerCase().includes(reg) || p.city.toLowerCase().includes(reg)) {
        score += 18;
        highlights.push(`Localizado em ${p.neighborhood}, ${p.city}`);
      }
    }

    if (profile.negotiationType && profile.negotiationType !== 'todos') {
      if (p.negotiationType === profile.negotiationType) score += 10;
      else score -= 22;
    }

    const finalScore = Math.min(99, Math.max(54, Math.round(score)));

    let matchReason = '';
    if (reasons.length > 0) {
      matchReason = reasons.slice(0, 2).join(' e ') + '.';
    } else if (p.propertyType === 'galpao') {
      matchReason = `Galpão de ${p.area.toLocaleString('pt-BR')} m² em ${p.neighborhood}, ${p.city}, com logística privilegiada no eixo Castello Branco.`;
    } else if (p.propertyType === 'comercial') {
      matchReason = `Endereço corporativo de destaque em ${p.neighborhood}, ${p.city}, pronto para valorizar a imagem da sua empresa.`;
    } else if (p.propertyType === 'terreno') {
      matchReason = `Área estratégica de ${p.area.toLocaleString('pt-BR')} m² em ${p.city} com excelente acesso viário e potencial de valorização.`;
    } else {
      matchReason = `Opção selecionada em ${p.neighborhood}, ${p.city}, com assessoria técnica da Gold Ville Imóveis.`;
    }

    let badgeLabel = 'Compatível';
    if (finalScore >= 94) badgeLabel = `${finalScore}% Alta aderência`;
    else if (finalScore >= 85) badgeLabel = `${finalScore}% Recomendado`;
    else badgeLabel = `${finalScore}% Aderente`;

    return {
      property: p,
      score: finalScore,
      matchReason,
      badgeLabel,
      keyHighlights: highlights.slice(0, 3),
    };
  });

  scoredList.sort((a, b) => b.score - a.score);

  let summary = 'Portfólio selecionado com curadoria técnica da Gold Ville Imóveis.';
  if (wantsLogistics) {
    summary = 'Priorizamos galpões industriais e condomínios logísticos com acesso estratégico à Rodovia Castello Branco e Rodoanel.';
  } else if (wantsCorporate) {
    summary = 'Selecionamos prédios e lajes corporativas em endereços empresariais consolidados de Barueri e Alphaville.';
  } else if (wantsLand) {
    summary = 'Destacamos áreas e terrenos industriais planos prontos para implantação ou projeto Built-to-Suit.';
  } else if (isFamily) {
    summary = 'Opções com amplo espaço, conforto e segurança para sua família.';
  } else if (isStudent) {
    summary = 'Imóveis práticos com boa mobilidade e acesso rápido a transporte e faculdades.';
  } else if (query) {
    summary = `Resultados ordenados por afinidade para "${profile.freeTextQuery}".`;
  }

  return {
    results: scoredList,
    personalizedSummary: summary,
  };
}

export async function fetchAiSmartMatch(
  query: string,
  profile: ClientProfile,
  properties: Property[]
): Promise<{
  personalizedSummary: string;
  scoredPropertyIds: { id: string; score: number; customReason: string }[];
} | null> {
  try {
    const res = await fetch('/api/smart-match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, profile, properties }),
    });

    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.warn('AI smart-match endpoint unreachable, using client heuristic engine:', err);
    return null;
  }
}

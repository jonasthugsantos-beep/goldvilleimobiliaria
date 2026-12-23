/**
 * Utilitários de formatação e leitura numérica em padrão brasileiro (ponto e vírgula).
 * Permite digitação livre de "." para milhar/decimal e "," para centavos/decimais.
 */

export function sanitizeDecimalInput(raw: string): string {
  return raw.replace(/[^\d.,]/g, '');
}

export function parseCurrencyBR(raw: string | number | undefined | null): number {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : 0;
  }
  if (!raw) return 0;

  const cleaned = String(raw).replace(/[^\d.,]/g, '').trim();
  if (!cleaned) return 0;

  // Se houver vírgula, pontos são separadores de milhar e a última vírgula é separador decimal
  if (cleaned.includes(',')) {
    const lastComma = cleaned.lastIndexOf(',');
    const intPart = cleaned.slice(0, lastComma).replace(/[.,]/g, '');
    const decPart = cleaned.slice(lastComma + 1).replace(/[.,]/g, '');
    const num = parseFloat(decPart ? `${intPart || '0'}.${decPart}` : intPart || '0');
    return Number.isFinite(num) ? num : 0;
  }

  // Sem vírgula: analisar pontos
  const dotParts = cleaned.split('.');
  if (dotParts.length === 1) {
    const num = parseFloat(cleaned);
    return Number.isFinite(num) ? num : 0;
  }

  // Múltiplos pontos (ex: "2.500.000") -> todos são separadores de milhar
  if (dotParts.length > 2) {
    const num = parseFloat(dotParts.join(''));
    return Number.isFinite(num) ? num : 0;
  }

  // Único ponto: se houver exatamente 3 dígitos após o ponto (ex: "2.500" ou "350.000"), tratar como milhar
  if (dotParts[1].length === 3) {
    const num = parseFloat(dotParts.join(''));
    return Number.isFinite(num) ? num : 0;
  }

  // Caso contrário (ex: "850.50" ou "125.5"), tratar como decimal
  const num = parseFloat(cleaned);
  return Number.isFinite(num) ? num : 0;
}

export function formatCurrencyBRInput(val: number | undefined | null, allowZero = false): string {
  if (val === undefined || val === null || !Number.isFinite(val)) return '';
  if (val === 0 && !allowZero) return '';
  const hasDecimals = Math.round(val * 100) % 100 !== 0;
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(val);
}

export function formatPriceBRL(val: number | undefined | null): string {
  const safeVal = typeof val === 'number' && Number.isFinite(val) ? val : 0;
  const hasCents = Math.round(safeVal * 100) % 100 !== 0;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(safeVal);
}

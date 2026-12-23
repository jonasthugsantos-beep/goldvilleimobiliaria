import React, { useState } from 'react';
import { Calculator, ArrowRight, ExternalLink } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

interface FinancingSimulatorProps {
  propertyPrice?: number;
  propertyTitle?: string;
  onOpenLeadModal?: () => void;
}

export const FinancingSimulator: React.FC<FinancingSimulatorProps> = ({
  propertyPrice = 1500000,
}) => {
  const { settings } = useSettings();
  const [price, setPrice] = useState<number>(propertyPrice || 1500000);
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(20);
  const [termYears, setTermYears] = useState<number>(20);
  const [interestRateYearly, setInterestRateYearly] = useState<number>(10.2);
  const [systemType, setSystemType] = useState<'SAC' | 'PRICE'>('SAC');

  const downPayment = (price * downPaymentPercent) / 100;
  const financedAmount = Math.max(0, price - downPayment);
  const totalMonths = termYears * 12;
  const monthlyRate = interestRateYearly / 100 / 12;

  const monthlyAmortization = totalMonths > 0 ? financedAmount / totalMonths : 0;
  const sacFirstInstallment = monthlyAmortization + financedAmount * monthlyRate;
  const sacLastInstallment = monthlyAmortization + monthlyAmortization * monthlyRate;

  const priceInstallment =
    totalMonths > 0 && monthlyRate > 0
      ? (financedAmount * (monthlyRate * Math.pow(1 + monthlyRate, totalMonths))) /
        (Math.pow(1 + monthlyRate, totalMonths) - 1)
      : 0;

  const currentFirstInstallment = systemType === 'SAC' ? sacFirstInstallment : priceInstallment;

  const formatBRL = (val: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(val);

  const cleanWhatsapp = (settings.whatsapp || '5511940061001').replace(/\D/g, '');
  const directWhatsappSimText = `Olá, Edson! Gostaria de consultar condições de financiamento imobiliário pela Gold Ville Imóveis para o valor de ${formatBRL(price)}.`;
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(directWhatsappSimText)}`;

  const officialBanks = [
    {
      id: 'caixa',
      bankName: 'Caixa Econômica Federal',
      officialUrl: 'https://simuladorhabitacao.caixa.gov.br/home',
      note: 'Linhas SFH, SFI e imóveis residenciais ou comerciais.',
    },
    {
      id: 'itau',
      bankName: 'Itaú Crédito Imobiliário',
      officialUrl: 'https://www.itau.com.br/emprestimos-financiamentos/credito-imobiliario',
      note: 'Taxas competitivas com análise digital.',
    },
    {
      id: 'bb',
      bankName: 'Banco do Brasil',
      officialUrl: 'https://cim-simulador-imovelproprio.apps.bb.com.br/simulacao-imobiliario/posso-contratar',
      note: 'Condições diferenciadas para empresas e correntistas.',
    },
    {
      id: 'bradesco',
      bankName: 'Bradesco Imóveis',
      officialUrl: 'https://banco.bradesco/html/classic/produtos-servicos/emprestimo-e-financiamento/encontre-seu-credito/simuladores-imoveis.shtm',
      note: 'Simulação ágil com prazos flexíveis.',
    },
    {
      id: 'santander',
      bankName: 'Santander Financiamentos',
      officialUrl: 'https://www.negociosimobiliarios.santander.com.br/negociosimobiliarios/#/dados-pessoais',
      note: 'Amortização de até 35 anos com acompanhamento online.',
    },
  ];

  return (
    <div className="space-y-12">
      <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 lg:p-10 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-8 border-b border-slate-200 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-[#0B1220] text-[#D4AF37] flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#9A7A12] block">
                Planejamento Financeiro
              </span>
              <h3 className="font-editorial text-2xl font-bold text-[#0B1220]">
                Simulador de Financiamento Imobiliário
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg self-start sm:self-auto border border-slate-200">
            <button
              type="button"
              onClick={() => setSystemType('SAC')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                systemType === 'SAC' ? 'bg-[#0B1220] text-white' : 'text-slate-600 hover:text-[#0B1220]'
              }`}
            >
              SAC (Decrescente)
            </button>
            <button
              type="button"
              onClick={() => setSystemType('PRICE')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                systemType === 'PRICE' ? 'bg-[#0B1220] text-white' : 'text-slate-600 hover:text-[#0B1220]'
              }`}
            >
              PRICE (Fixa)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-2 text-slate-700">
                <span className="uppercase tracking-wider">Valor do Imóvel</span>
                <span className="text-[#0B1220] font-bold font-editorial text-base tabular-nums">{formatBRL(price)}</span>
              </div>
              <input
                type="range"
                min={250000}
                max={25000000}
                step={50000}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full accent-[#0B1220] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-500 mt-1 tabular-nums">
                <span>R$ 250 mil</span>
                <span>R$ 25 milhões</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-2 text-slate-700">
                <span className="uppercase tracking-wider">Entrada ({downPaymentPercent}%)</span>
                <span className="text-[#0B1220] font-bold text-sm tabular-nums">{formatBRL(downPayment)}</span>
              </div>
              <input
                type="range"
                min={10}
                max={70}
                step={5}
                value={downPaymentPercent}
                onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                className="w-full accent-[#C9A227] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                <span>10%</span>
                <span>70%</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                  Prazo de Amortização
                </label>
                <select
                  value={termYears}
                  onChange={(e) => setTermYears(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-sm text-slate-800 outline-none focus:border-[#0B1220]"
                >
                  <option value={10}>10 anos (120 meses)</option>
                  <option value={15}>15 anos (180 meses)</option>
                  <option value={20}>20 anos (240 meses)</option>
                  <option value={25}>25 anos (300 meses)</option>
                  <option value={30}>30 anos (360 meses)</option>
                  <option value={35}>35 anos (420 meses)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                  Taxa Estimada (% a.a.)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="6"
                  max="18"
                  value={interestRateYearly}
                  onChange={(e) => setInterestRateYearly(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-sm text-slate-800 outline-none focus:border-[#0B1220] tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#0B1220] rounded-xl p-6 sm:p-8 text-white text-center space-y-4 border border-[#1E293B]">
            <span className="text-[11px] uppercase tracking-widest text-[#D4AF37] block font-semibold">
              {systemType === 'SAC' ? 'Primeira Parcela Estimada (SAC)' : 'Parcela Fixa Estimada (PRICE)'}
            </span>
            <div className="text-3xl sm:text-4xl font-bold font-editorial text-white tracking-tight tabular-nums">
              {formatBRL(currentFirstInstallment)}
              <span className="text-xs text-slate-300 font-sans font-normal ml-1">/mês</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs py-3 border-y border-[#1E293B] text-slate-300 tabular-nums">
              <div className="text-left">
                <span className="block text-slate-400 text-[11px]">Valor Financiado</span>
                <strong className="text-white text-sm">{formatBRL(financedAmount)}</strong>
              </div>
              <div className="text-right">
                <span className="block text-slate-400 text-[11px]">
                  {systemType === 'SAC' ? 'Última Parcela (Est.)' : 'Prazo Total'}
                </span>
                <strong className="text-[#D4AF37] text-sm">
                  {systemType === 'SAC' ? formatBRL(sacLastInstallment) : `${totalMonths} meses`}
                </strong>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Valores referenciais. Taxas, seguros e condições variam conforme enquadramento bancário.
            </p>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-[#C9A227] hover:bg-[#D4AF37] text-[#0B1220] font-bold py-3 rounded-md text-xs uppercase tracking-wider transition-colors"
            >
              <span>Consultar com Edson Ferreira</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      <div>
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#9A7A12] block mb-2">
            Bancos Parceiros
          </span>
          <h4 className="font-editorial text-2xl font-bold text-[#0B1220]">
            Simuladores Oficiais
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {officialBanks.map((bank) => (
            <a
              key={bank.id}
              href={bank.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white rounded-lg p-5 border border-slate-200 hover:border-[#C9A227] transition-colors flex flex-col justify-between gap-4 group"
            >
              <div>
                <h5 className="font-semibold text-sm text-[#0B1220] group-hover:text-[#9A7A12] transition-colors mb-1.5">
                  {bank.bankName}
                </h5>
                <p className="text-xs text-slate-500 leading-relaxed">{bank.note}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1220] group-hover:text-[#9A7A12]">
                <span>Simular</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

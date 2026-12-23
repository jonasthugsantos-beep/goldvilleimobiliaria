import React, { useState, useEffect } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { LeadInterest } from '../types';
import { X, CheckCircle2, MessageCircle, Send } from 'lucide-react';
import confetti from 'canvas-confetti';
import { trackEvent } from '../lib/analytics';

interface LeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  propertyTitle?: string;
  propertyId?: string;
  propertyCode?: string;
  defaultInterest?: LeadInterest;
}

export const LeadModal: React.FC<LeadModalProps> = ({
  isOpen,
  onClose,
  propertyTitle,
  propertyId,
  propertyCode,
  defaultInterest = 'visita',
}) => {
  const { submitLead, settings } = useSettings();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [interestType, setInterestType] = useState<LeadInterest>(defaultInterest);
  const [message, setMessage] = useState(
    propertyTitle
      ? `Olá, Edson! Tenho interesse no imóvel "${propertyTitle}"${propertyCode ? ` (Cód: ${propertyCode})` : ''} e gostaria de agendar uma visita ou receber ficha técnica.`
      : 'Olá, Edson! Gostaria de agendar uma conversa sobre galpões ou imóveis da Gold Ville Imóveis.'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    setInterestType(defaultInterest);
    setMessage(
      propertyTitle
        ? `Olá, Edson! Tenho interesse no imóvel "${propertyTitle}"${propertyCode ? ` (Cód: ${propertyCode})` : ''} e gostaria de agendar uma visita ou receber ficha técnica.`
        : 'Olá, Edson! Gostaria de agendar uma conversa sobre galpões ou imóveis da Gold Ville Imóveis.'
    );
  }, [propertyTitle, propertyCode, defaultInterest, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    setIsSubmitting(true);
    try {
      await submitLead({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        interestType,
        propertyId,
        propertyTitle,
        message: message.trim(),
        origin: 'Formulário Modal de Interesse',
        pageUrl: window.location.href,
        campaign: new URLSearchParams(window.location.search).get('utm_campaign') || undefined,
      });

      trackEvent('lead_submit', {
        targetId: propertyId,
        targetTitle: propertyTitle || 'Lead Form',
      });

      confetti({
        particleCount: 60,
        spread: 55,
        origin: { y: 0.6 },
        colors: ['#0B1220', '#C9A227', '#25D366'],
      });

      setIsSubmitted(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const cleanWhatsapp = (settings.whatsapp || '5511940061001').replace(/\D/g, '');
  const directWhatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    `Olá, Edson! Sou ${name || 'um cliente do site Gold Ville Imóveis'}. ${message}`
  )}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070D19]/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-2xl text-[#0F172A] max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 transition-colors"
          aria-label="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        {!isSubmitted ? (
          <div>
            <span className="text-xs uppercase tracking-widest text-[#9A7A12] font-semibold block mb-1">
              Gold Ville Imóveis · {settings.creci || 'CRECI-SP 69.322'}
            </span>
            <h3 className="font-editorial text-xl sm:text-2xl font-bold text-[#0B1220] mb-1">
              Agendar Visita ou Solicitar Ficha
            </h3>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              {propertyTitle
                ? `Atendimento direto com Edson Ferreira sobre: ${propertyTitle}`
                : 'Converse diretamente com Edson Ferreira para uma busca técnica sob medida.'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-700 font-semibold mb-1">
                  Nome Completo / Empresa *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Carlos Mendes / Logística SP"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 focus:border-[#0B1220] focus:ring-1 focus:ring-[#0B1220] text-sm text-[#0F172A] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-700 font-semibold mb-1">
                    WhatsApp ou Telefone *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="(11) 90000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 focus:border-[#0B1220] focus:ring-1 focus:ring-[#0B1220] text-sm text-[#0F172A] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-700 font-semibold mb-1">
                    E-mail Corporativo
                  </label>
                  <input
                    type="email"
                    placeholder="contato@empresa.com.br"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 focus:border-[#0B1220] focus:ring-1 focus:ring-[#0B1220] text-sm text-[#0F172A] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-700 font-semibold mb-1">
                  Objetivo Principal
                </label>
                <select
                  value={interestType}
                  onChange={(e) => setInterestType(e.target.value as LeadInterest)}
                  className="w-full px-4 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 focus:border-[#0B1220] focus:ring-1 focus:ring-[#0B1220] text-sm text-[#0F172A] outline-none"
                >
                  <option value="visita">Agendar Visita Técnica</option>
                  <option value="alugar">Locação de Galpão / Comercial / Residencial</option>
                  <option value="comprar">Compra ou Aquisição de Área</option>
                  <option value="vender">Anunciar Imóvel na Gold Ville</option>
                  <option value="investir">Investimento / Built-to-Suit</option>
                  <option value="informacao">Informações Gerais</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-700 font-semibold mb-1">
                  Mensagem
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 focus:border-[#0B1220] focus:ring-1 focus:ring-[#0B1220] text-sm text-[#0F172A] outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 bg-[#C9A227] hover:bg-[#D4AF37] text-[#0B1220] font-bold py-3.5 rounded-lg text-sm transition-colors disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Enviando...</span>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Enviar Solicitação</span>
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="text-center py-6">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="font-editorial text-2xl font-bold text-[#0B1220] mb-2">
              Solicitação Recebida
            </h3>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              Obrigado, <strong className="text-[#0B1220]">{name}</strong>. Seus dados foram enviados para Edson Ferreira (Gold Ville Imóveis), que retornará em breve.
            </p>

            <div className="space-y-3">
              <a
                href={directWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20BA5A] text-white font-bold py-3 rounded-lg text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Chamar Agora no WhatsApp (11) 94006-1001</span>
              </a>
              <button
                onClick={() => {
                  setIsSubmitted(false);
                  onClose();
                }}
                className="w-full py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

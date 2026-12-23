import React, { useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { Mail, Phone, MapPin, MessageCircle, Clock, Instagram, Send, CheckCircle2, Globe } from 'lucide-react';
import confetti from 'canvas-confetti';
import { trackEvent } from '../lib/analytics';
import { GOLDVILLE_INSTAGRAM_URL } from '../lib/seedData';

export const ContactPage: React.FC = () => {
  const { settings, submitLead } = useSettings();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const cleanWhatsapp = (settings.whatsapp || '5511940061001').replace(/\D/g, '');
  const directWhatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    'Olá, Edson! Entrei em contato pela página Fale Conosco da Gold Ville Imóveis.'
  )}`;
  const instagramUrl = settings.instagramUrl || GOLDVILLE_INSTAGRAM_URL;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    setIsSubmitting(true);
    try {
      await submitLead({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        interestType: 'informacao',
        message: message.trim(),
        origin: 'Página de Contato Oficial',
        pageUrl: window.location.href,
      });

      trackEvent('lead_submit', { targetTitle: 'Formulário Contato Gold Ville' });

      confetti({
        particleCount: 60,
        spread: 55,
        origin: { y: 0.6 },
        colors: ['#0B1220', '#C9A227', '#25D366'],
      });

      setIsSuccess(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#0F172A]">
      <section className="bg-[#0B1220] text-white py-16 px-4 sm:px-6 lg:px-8 border-b border-[#1E293B]">
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <span className="text-[#D4AF37] text-xs uppercase tracking-[0.2em] font-semibold block">
            Gold Ville Imóveis · {settings.creci || 'CRECI-SP 69.322'}
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-white tracking-tight">
            Entre em Contato
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Atendimento direto com Edson Ferreira para galpões, áreas industriais, corporativo e residenciais.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-4">
            <div className="p-6 sm:p-8 rounded-xl bg-white border border-slate-200 space-y-4 shadow-sm">
              <h3 className="font-editorial text-xl font-bold text-[#0B1220]">
                Canais Oficiais
              </h3>

              <div className="space-y-3 text-sm text-slate-700">
                <a
                  href={directWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3.5 rounded-lg bg-[#0B1220] text-white hover:bg-[#111B2E] transition-colors"
                >
                  <MessageCircle className="w-5 h-5 text-[#D4AF37] shrink-0" />
                  <div className="tabular-nums">
                    <div className="text-[11px] text-[#D4AF37] uppercase tracking-wider font-semibold">WhatsApp Principal</div>
                    <div className="text-sm font-semibold">(11) 94006-1001</div>
                  </div>
                </a>

                <div className="flex items-center gap-3 p-3.5 rounded-lg bg-[#F8F9FB] border border-slate-200 tabular-nums">
                  <Phone className="w-5 h-5 text-[#C9A227] shrink-0" />
                  <div>
                    <div className="text-[11px] text-slate-500 uppercase tracking-wider">Telefone Secundário</div>
                    <div className="font-medium text-[#0B1220]">(11) 99119-3000</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3.5 rounded-lg bg-[#F8F9FB] border border-slate-200">
                  <Mail className="w-5 h-5 text-[#C9A227] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] text-slate-500 uppercase tracking-wider">E-mail</div>
                    <a
                      href={`mailto:${settings.email || 'edson@galpao.net'}`}
                      className="truncate font-medium text-[#0B1220] hover:text-[#9A7A12] block"
                    >
                      {settings.email || 'edson@galpao.net'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-lg bg-[#F8F9FB] border border-slate-200">
                  <MapPin className="w-5 h-5 text-[#C9A227] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] text-slate-500 uppercase tracking-wider">Escritório</div>
                    <div className="text-xs font-medium text-[#0B1220] leading-relaxed">
                      {settings.address || 'Rua Adelino Cardana, 293, Sala 1313 — Centro / Bethaville, Barueri - SP, CEP 06401-147'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3.5 rounded-lg bg-[#F8F9FB] border border-slate-200">
                  <Globe className="w-5 h-5 text-[#C9A227] shrink-0" />
                  <div>
                    <div className="text-[11px] text-slate-500 uppercase tracking-wider">Portais Associados</div>
                    <div className="text-xs font-medium text-[#0B1220]">www.goldville.com.br · www.galpao.net</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3.5 rounded-lg bg-[#F8F9FB] border border-slate-200">
                  <Clock className="w-5 h-5 text-[#C9A227] shrink-0" />
                  <div>
                    <div className="text-[11px] text-slate-500 uppercase tracking-wider">Atendimento</div>
                    <div className="text-xs font-medium text-[#0B1220]">Segunda a Sexta, 08h30 às 18h (visitas agendadas)</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
              <span>Instagram oficial</span>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0B1220] hover:text-[#9A7A12] font-semibold flex items-center gap-1.5"
              >
                <Instagram className="w-4 h-4 text-[#C9A227]" />
                <span>@goldvilleimoveis</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
            <h3 className="font-editorial text-2xl font-bold text-[#0B1220] mb-2">
              Envie sua Demanda
            </h3>
            <p className="text-xs text-slate-600 mb-6">
              Informe metragem, região ou tipo de imóvel desejado para retornarmos com opções aderentes.
            </p>

            {!isSuccess ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-600 font-semibold mb-1">
                    Nome Completo / Empresa *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Seu nome ou razão social"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-sm text-[#0F172A] outline-none focus:border-[#0B1220]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-600 font-semibold mb-1">
                      WhatsApp ou Telefone *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="(11) 90000-0000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-sm text-[#0F172A] outline-none focus:border-[#0B1220]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-600 font-semibold mb-1">
                      E-mail
                    </label>
                    <input
                      type="email"
                      placeholder="contato@empresa.com.br"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-sm text-[#0F172A] outline-none focus:border-[#0B1220]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-600 font-semibold mb-1">
                    Como podemos ajudar?
                  </label>
                  <textarea
                    rows={5}
                    placeholder="Ex: Busco galpão de 3.000 m² com docas próximo à Castello Branco..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg bg-[#F8F9FB] border border-slate-300 text-sm text-[#0F172A] outline-none focus:border-[#0B1220] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 bg-[#C9A227] hover:bg-[#D4AF37] text-[#0B1220] font-bold py-3.5 rounded-md text-xs uppercase tracking-wider transition-colors disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Enviando...' : 'Enviar Mensagem'}</span>
                </button>
              </form>
            ) : (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
                <h4 className="font-editorial text-2xl font-bold text-[#0B1220]">
                  Mensagem Enviada
                </h4>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Obrigado pelo contato. Edson Ferreira retornará em breve pelo WhatsApp informado.
                </p>
                <button
                  onClick={() => setIsSuccess(false)}
                  className="px-5 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  Enviar nova mensagem
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useRef, useEffect } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { MessageCircle, Send, X, Instagram, ArrowRight, Minimize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { trackEvent } from '../lib/analytics';
import { GOLDVILLE_ASSETS, GOLDVILLE_INSTAGRAM_URL } from '../lib/seedData';

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  timestamp: string;
  actionButtons?: Array<{
    label: string;
    actionType: 'whatsapp' | 'instagram' | 'catalog';
    url?: string;
  }>;
}

export const VirtualAssistant: React.FC<{ onNavigate?: (route: string) => void }> = ({ onNavigate }) => {
  const { settings, properties } = useSettings();
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpenedBefore, setHasOpenedBefore] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const cleanWhatsapp = (settings.whatsapp || '5511940061001').replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    'Olá, Edson! Conversei com a assistente Sofia no site da Gold Ville Imóveis e gostaria de atendimento.'
  )}`;
  const instagramUrl = settings.instagramUrl || GOLDVILLE_INSTAGRAM_URL;

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'assistant',
      text: 'Olá! Sou Sofia, consultora virtual da Gold Ville Imóveis (@goldvilleimoveis), fundada em 1988 por Edson Ferreira (CRECI-SP 69.322). Posso ajudar você a encontrar galpões industriais, áreas logísticas, imóveis corporativos ou residenciais na Zona Oeste de SP.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      actionButtons: [
        { label: 'WhatsApp (11) 94006-1001', actionType: 'whatsapp', url: whatsappUrl },
        { label: '@goldvilleimoveis', actionType: 'instagram', url: instagramUrl },
      ],
    },
  ]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      if (!hasOpenedBefore) {
        setHasOpenedBefore(true);
        trackEvent('page_view', { targetId: 'virtual_assistant_open', targetTitle: 'Assistente Virtual Aberta' });
      }
    }
  }, [isOpen, messages, hasOpenedBefore]);

  const generateLocalResponse = (query: string): { text: string; buttons?: ChatMessage['actionButtons'] } => {
    const q = query.toLowerCase();

    if (q.includes('galp') || q.includes('logíst') || q.includes('logist') || q.includes('doca') || q.includes('castello')) {
      return {
        text: 'Somos especialistas em galpões industriais e condomínios logísticos no eixo Rodovia Presidente Castello Branco, Rodoanel, Barueri, Osasco e Jandira. Trabalhamos com opções de pé-direito de 10 m a 12 m, docas elevadas e piso de alta resistência.',
        buttons: [
          { label: 'Ver Galpões e Imóveis', actionType: 'catalog' },
          { label: 'Falar com Edson no WhatsApp', actionType: 'whatsapp', url: whatsappUrl },
        ],
      };
    }

    if (q.includes('endereço') || q.includes('endereco') || q.includes('onde') || q.includes('barueri') || q.includes('alphaville')) {
      return {
        text: 'Nosso escritório fica na Rua Adelino Cardana, 293, Sala 1313 — Centro / Bethaville, Barueri - SP (CEP 06401-147), com atuação forte em Alphaville, Tamboré, Bethaville, Osasco, Jandira, Itapevi, Cotia, Santana de Parnaíba e Jundiaí.',
        buttons: [
          { label: 'Falar no WhatsApp', actionType: 'whatsapp', url: whatsappUrl },
        ],
      };
    }

    if (q.includes('telefone') || q.includes('whatsapp') || q.includes('email') || q.includes('e-mail') || q.includes('contato')) {
      return {
        text: 'Atendimento direto da Gold Ville Imóveis: WhatsApp principal (11) 94006-1001, telefone secundário (11) 99119-3000 e e-mail edson@galpao.net.',
        buttons: [
          { label: 'Abrir WhatsApp (11) 94006-1001', actionType: 'whatsapp', url: whatsappUrl },
          { label: 'Instagram @goldvilleimoveis', actionType: 'instagram', url: instagramUrl },
        ],
      };
    }

    if (q.includes('terreno') || q.includes('área') || q.includes('area') || q.includes('bts') || q.includes('built')) {
      return {
        text: 'Temos glebas e terrenos industriais planos às margens de rodovias, ideais para parques logísticos, transportadoras e operações Built-to-Suit (BTS). Fale com Edson Ferreira para receber estudos de viabilidade.',
        buttons: [
          { label: 'Ver Catálogo', actionType: 'catalog' },
          { label: 'Solicitar Estudo no WhatsApp', actionType: 'whatsapp', url: whatsappUrl },
        ],
      };
    }

    const count = properties.filter((p) => p.published).length;
    return {
      text: `Temos ${count} imóveis publicados na Gold Ville Imóveis. Para uma curadoria sob medida com Edson Ferreira (CRECI-SP 69.322), chame no WhatsApp (11) 94006-1001 ou confira nosso Instagram @goldvilleimoveis.`,
      buttons: [
        { label: 'Chamar Edson no WhatsApp', actionType: 'whatsapp', url: whatsappUrl },
        { label: '@goldvilleimoveis', actionType: 'instagram', url: instagramUrl },
      ],
    };
  };

  const handleSendMessage = async (userText: string) => {
    if (!userText.trim()) return;

    const userMessage: ChatMessage = {
      id: 'msg_' + Date.now(),
      sender: 'user',
      text: userText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          history: messages.slice(-5),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.reply) {
          setMessages((prev) => [
            ...prev,
            {
              id: 'msg_' + (Date.now() + 1),
              sender: 'assistant',
              text: data.reply,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              actionButtons: [
                { label: 'WhatsApp (11) 94006-1001', actionType: 'whatsapp', url: whatsappUrl },
                { label: '@goldvilleimoveis', actionType: 'instagram', url: instagramUrl },
              ],
            },
          ]);
          setIsTyping(false);
          return;
        }
      }
    } catch {
      // Fallback below
    }

    setTimeout(() => {
      const fallback = generateLocalResponse(userText);
      setMessages((prev) => [
        ...prev,
        {
          id: 'msg_' + (Date.now() + 1),
          sender: 'assistant',
          text: fallback.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actionButtons: fallback.buttons,
        },
      ]);
      setIsTyping(false);
    }, 450);
  };

  const quickQuestions = [
    'Galpão logístico na Castello Branco',
    'Terreno industrial perto do Rodoanel',
    'Prédio ou laje comercial em Alphaville',
    'Endereço e telefone da Gold Ville',
  ];

  return (
    <aside aria-label="Consultora Virtual Gold Ville" className="fixed bottom-6 left-6 z-40">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-3 bg-[#0B1220] text-white p-1.5 sm:pr-4 rounded-full shadow-2xl hover:bg-[#111B2E] border border-[#C9A227]/60 transition-colors focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
          title="Falar com Sofia — Gold Ville Imóveis"
        >
          <img
            src={GOLDVILLE_ASSETS.sofiaAssistant}
            alt="Sofia, consultora virtual da Gold Ville Imóveis"
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-full object-cover border border-[#C9A227]/40 shrink-0"
          />
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-xs font-semibold text-white">Sofia · Consultoria</span>
            <span className="text-[10px] text-[#D4AF37]">Gold Ville Imóveis</span>
          </div>
        </button>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.2 }}
            className="w-[340px] sm:w-[390px] h-[500px] max-h-[82vh] bg-[#F8F9FB] border border-slate-200 rounded-xl shadow-2xl flex flex-col overflow-hidden text-[#0F172A]"
          >
            <div className="bg-[#0B1220] text-white px-4 py-3.5 flex items-center justify-between border-b border-[#1E293B]">
              <div className="flex items-center gap-3">
                <img
                  src={GOLDVILLE_ASSETS.sofiaAssistant}
                  alt="Sofia, consultora virtual"
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border border-[#C9A227]/40 shrink-0"
                />
                <div>
                  <span className="font-editorial text-sm font-bold text-white block">Sofia</span>
                  <span className="text-[11px] text-slate-300 block">Gold Ville Imóveis · @goldvilleimoveis</span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                  title="Minimizar"
                >
                  <Minimize2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                  title="Fechar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs bg-[#F8F9FB]">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-lg px-3.5 py-2.5 leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-[#0B1220] text-white'
                        : 'bg-white border border-slate-200 text-[#0F172A]'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                    <span
                      className={`text-[10px] mt-1 block text-right tabular-nums ${
                        msg.sender === 'user' ? 'text-slate-400' : 'text-slate-400'
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                  </div>

                  {msg.actionButtons && msg.actionButtons.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5 max-w-[85%]">
                      {msg.actionButtons.map((btn, i) => {
                        if (btn.actionType === 'whatsapp') {
                          return (
                            <a
                              key={i}
                              href={btn.url || whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#25D366] hover:bg-[#20BA5A] text-white text-[11px] font-semibold transition-colors"
                            >
                              <MessageCircle className="w-3 h-3 fill-white" />
                              <span>{btn.label}</span>
                            </a>
                          );
                        }
                        if (btn.actionType === 'instagram') {
                          return (
                            <a
                              key={i}
                              href={btn.url || instagramUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#0B1220] hover:bg-[#1E293B] text-[#D4AF37] text-[11px] font-semibold transition-colors"
                            >
                              <Instagram className="w-3 h-3" />
                              <span>{btn.label}</span>
                            </a>
                          );
                        }
                        return (
                          <button
                            key={i}
                            onClick={() => {
                              setIsOpen(false);
                              if (onNavigate) onNavigate('/imoveis');
                              else window.location.href = '/imoveis';
                            }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white hover:bg-[#0B1220] hover:text-white border border-slate-300 text-[#0B1220] text-[11px] font-semibold transition-colors"
                          >
                            <span>{btn.label}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="text-[11px] text-slate-500 pl-1">Sofia está escrevendo...</div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="px-3 py-2 border-t border-slate-200 bg-white overflow-x-auto flex gap-1.5 no-scrollbar">
              {quickQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q)}
                  className="px-2.5 py-1 rounded-md bg-[#F8F9FB] hover:bg-[#C9A227]/15 border border-slate-200 text-[#0B1220] text-[10px] whitespace-nowrap font-medium transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputText);
              }}
              className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Ex: Galpão 5.000 m² em Barueri..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 px-3 py-2 text-xs rounded-md border border-slate-300 focus:outline-none focus:border-[#0B1220] text-slate-800"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-2 bg-[#C9A227] hover:bg-[#D4AF37] text-[#0B1220] rounded-md disabled:opacity-40 transition-colors"
                aria-label="Enviar mensagem"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
};

import { GoogleGenAI } from '@google/genai';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const { message, history } = body || {};

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Mensagem inválida' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(200).json({
        reply: 'Olá! Sou Sofia, consultora virtual da Gold Ville Imóveis (@goldvilleimoveis), fundada em 1988 por Edson Ferreira (CRECI-SP 69.322). Estou à disposição para apresentar galpões industriais, condomínios logísticos, áreas comerciais e residenciais em Barueri, Alphaville e eixo Castello Branco.',
      });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const systemInstruction = `Você é Sofia, assistente virtual e consultora da Gold Ville Imóveis (@goldvilleimoveis).
Informações verificadas da imobiliária:
- Corretor responsável e fundador: Edson Ferreira (Edson Ferreira dos Santos), CRECI-SP 69.322
- Fundação: 1988 (mais de 35 anos de atuação no mercado)
- Especialidade: locação e venda de galpões industriais e logísticos, condomínios logísticos, terrenos e áreas industriais, prédios comerciais e imóveis selecionados
- Regiões: Barueri (Alphaville, Tamboré, Bethaville, Centro), Osasco, Carapicuíba, Jandira, Itapevi, Cotia, Santana de Parnaíba, Jundiaí e eixo Rodovia Presidente Castello Branco / Rodoanel Mário Covas
- WhatsApp principal: (11) 94006-1001 | Telefone secundário: (11) 99119-3000 | E-mail: edson@galpao.net
- Endereço: Rua Adelino Cardana, 293, Sala 1313 — Centro / Bethaville, Barueri - SP, CEP 06401-147
Mantenha respostas objetivas (2 a 4 frases), consultivas, elegantes e orientadas à ação (agendar visita ou falar direto com Edson Ferreira no WhatsApp).`;

    const contents: any[] = [];
    if (Array.isArray(history)) {
      for (const h of history.slice(-6)) {
        contents.push({
          role: h.sender === 'user' ? 'user' : 'model',
          parts: [{ text: h.text }],
        });
      }
    }
    contents.push({ role: 'user', parts: [{ text: message }] });

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents,
      config: { systemInstruction },
    });

    return res.status(200).json({ reply: response.text });
  } catch (error: any) {
    console.warn('Assistant serverless fallback:', error?.message || error);
    return res.status(200).json({
      reply: 'Para agilizar seu atendimento com a Gold Ville Imóveis e Edson Ferreira (CRECI-SP 69.322), fale diretamente pelo WhatsApp (11) 94006-1001 ou acompanhe novidades no Instagram @goldvilleimoveis.',
    });
  }
}

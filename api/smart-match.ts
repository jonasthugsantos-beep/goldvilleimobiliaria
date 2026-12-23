import { GoogleGenAI } from '@google/genai';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const { query, profile, properties } = body || {};

    if (!Array.isArray(properties) || properties.length === 0) {
      return res.status(400).json({ error: 'Lista de imóveis ausente' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(200).json({
        personalizedSummary: 'Selecionamos os imóveis e galpões mais compatíveis com o seu objetivo.',
        scoredPropertyIds: [],
      });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const condensedCatalog = properties.map((p: any) => ({
      id: p.id,
      title: p.title,
      type: p.propertyType,
      neighborhood: p.neighborhood,
      city: p.city,
      area: p.area,
      bedrooms: p.bedrooms,
      price: p.price,
      negotiationType: p.negotiationType,
      features: p.features?.slice(0, 6),
    }));

    const prompt = `Você é um consultor da Gold Ville Imóveis (especialista em galpões industriais, logística, corporativo e imóveis selecionados desde 1988 em Barueri, Alphaville, Osasco e eixo Castello Branco).
O cliente procura um imóvel com base nas seguintes informações:
- Busca em Linguagem Natural: "${query || 'Não informada'}"
- Porte / Pessoas: "${profile?.peopleCount || 'Não informado'}"
- Perfil / Momento: "${profile?.lifeStage || (profile?.isStudent ? 'estudante' : 'Não informado')}"
- Preferência de uso: "${profile?.housingPreference || 'Não informado'}"
- Estilo / Necessidade operacional: "${profile?.lifestyle || 'Não informado'}"
- Prioridade de localização: "${profile?.locationPriority || 'Não informado'}"

Catálogo disponível:
${JSON.stringify(condensedCatalog, null, 2)}

Retorne ESTRITAMENTE um objeto JSON válido com:
- "personalizedSummary": frase consultiva em português resumindo o perfil identificado
- "scoredPropertyIds": array de { "id": string, "score": number (60 a 99), "customReason": string curta explicando por que faz sentido }`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: { responseMimeType: 'application/json' },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.status(200).json(parsed);
  } catch (err: any) {
    console.warn('Smart match serverless fallback:', err?.message || err);
    return res.status(200).json({
      personalizedSummary: 'Selecionamos as opções mais aderentes ao perfil informado.',
      scoredPropertyIds: [],
    });
  }
}

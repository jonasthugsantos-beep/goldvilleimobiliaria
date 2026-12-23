import express from 'express';
import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import { put } from '@vercel/blob';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Setup multer in-memory storage for handling file uploads (supports images, large videos, PDFs up to 120MB)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 120 * 1024 * 1024, // 120MB limit for high-res photos and videos
  },
});

// Initialize Gemini client with aistudio-build header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// 0. Vercel Blob Direct Client Token Endpoint (Bypasses 4.5MB Vercel serverless payload limit for large videos & unlimited photos)
app.post('/api/blob-token', async (req, res) => {
  try {
    const token = process.env.BLOB_READ_WRITE_TOKEN || 'vercel_blob_rw_SgNAy9Ymf4TxrU5m_TXI7k0fHzE00wAz7xjK6fPvBZRQtG9';
    const jsonResponse = await handleUpload({
      body: req.body as HandleUploadBody,
      request: req,
      token,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: [
          'image/*',
          'video/*',
          'application/*',
          'text/*',
        ],
        maximumSizeInBytes: 500 * 1024 * 1024,
        addRandomSuffix: true,
      }),
    });

    return res.status(200).json(jsonResponse);
  } catch (error: any) {
    console.error('Vercel Blob handleUpload failure:', error);
    return res.status(400).json({ error: error?.message || 'Erro ao gerar token do Vercel Blob' });
  }
});

// 1. Vercel Blob Upload Endpoint (Single File - Photos, Videos, Documents)
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo enviado' });
    }

    const token = process.env.BLOB_READ_WRITE_TOKEN || 'vercel_blob_rw_SgNAy9Ymf4TxrU5m_TXI7k0fHzE00wAz7xjK6fPvBZRQtG9';
    const cleanOriginalName = (req.file.originalname || 'upload.jpg').replace(/[^a-zA-Z0-9._-]/g, '_');
    const isVideo = req.file.mimetype?.startsWith('video/');
    const isImage = req.file.mimetype?.startsWith('image/');
    const folder = isVideo ? 'videos' : isImage ? 'fotos' : 'anexos';
    const filename = `goldville-imoveis/${folder}/${Date.now()}-${cleanOriginalName}`;

    if (token) {
      const blob = await put(filename, req.file.buffer, {
        access: 'public',
        contentType: req.file.mimetype || (isVideo ? 'video/mp4' : 'image/jpeg'),
        token,
      });

      return res.json({
        success: true,
        url: blob.url,
        pathname: blob.pathname,
        provider: 'vercel-blob',
        fileType: isVideo ? 'video' : isImage ? 'image' : 'document',
        size: req.file.size,
      });
    }

    // In local dev without BLOB_READ_WRITE_TOKEN, return data URL so upload never fails
    const base64 = `data:${req.file.mimetype || (isVideo ? 'video/mp4' : 'image/jpeg')};base64,${req.file.buffer.toString('base64')}`;
    return res.json({
      success: true,
      url: base64,
      provider: 'local-fallback',
      fileType: isVideo ? 'video' : isImage ? 'image' : 'document',
      size: req.file.size,
      message: 'Arquivo processado com sucesso. Configure BLOB_READ_WRITE_TOKEN para CDN em nuvem permanente.',
    });
  } catch (error: any) {
    console.error('Vercel Blob upload failure:', error);
    return res.status(500).json({
      error: error?.message || 'Falha no upload do arquivo para o Vercel Blob',
    });
  }
});

// 2. Vercel Blob Multiple Upload Endpoint (Up to 100 files simultaneously)
app.post('/api/upload/multiple', upload.array('files', 100), async (req, res) => {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'Nenhum arquivo enviado' });
    }

    const token = process.env.BLOB_READ_WRITE_TOKEN || 'vercel_blob_rw_SgNAy9Ymf4TxrU5m_TXI7k0fHzE00wAz7xjK6fPvBZRQtG9';
    const uploadedUrls: string[] = [];

    for (const f of files) {
      const cleanOriginalName = (f.originalname || 'upload.jpg').replace(/[^a-zA-Z0-9._-]/g, '_');
      const isVideo = f.mimetype?.startsWith('video/');
      const isImage = f.mimetype?.startsWith('image/');
      const folder = isVideo ? 'videos' : isImage ? 'fotos' : 'anexos';
      const filename = `goldville-imoveis/${folder}/${Date.now()}-${cleanOriginalName}`;

      if (token) {
        const blob = await put(filename, f.buffer, {
          access: 'public',
          contentType: f.mimetype || (isVideo ? 'video/mp4' : 'image/jpeg'),
          token,
        });
        uploadedUrls.push(blob.url);
      } else {
        const base64 = `data:${f.mimetype || (isVideo ? 'video/mp4' : 'image/jpeg')};base64,${f.buffer.toString('base64')}`;
        uploadedUrls.push(base64);
      }
    }

    return res.json({
      success: true,
      urls: uploadedUrls,
      count: uploadedUrls.length,
    });
  } catch (error: any) {
    console.error('Multiple upload failure:', error);
    return res.status(500).json({
      error: error?.message || 'Falha no upload múltiplo para o Vercel Blob',
    });
  }
});

// 3. CORS Proxy for Watermarking external assets without canvas taint
app.get('/api/proxy-image', async (req, res) => {
  try {
    const imageUrl = req.query.url as string;
    if (!imageUrl) {
      return res.status(400).send('URL de imagem ausente');
    }

    const response = await fetch(imageUrl);
    if (!response.ok) {
      return res.status(response.status).send('Erro ao buscar imagem externa');
    }

    const contentType = response.headers.get('content-type') || 'image/jpeg';
    const buffer = await response.arrayBuffer();

    res.setHeader('Content-Type', contentType);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(Buffer.from(buffer));
  } catch (error: any) {
    return res.status(500).send(error?.message || 'Erro no proxy');
  }
});

// 4. Endpoint for Sofia - Virtual Assistant
app.post('/api/assistant', async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Mensagem inválida' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        reply: 'Olá! Sou Sofia, consultora virtual da Gold Ville Imóveis (@goldvilleimoveis), fundada em 1988 por Edson Ferreira (CRECI-SP 69.322). Posso ajudar a localizar galpões industriais, condomínios logísticos, áreas comerciais e imóveis residenciais em Barueri, Alphaville e eixo Castello Branco.',
      });
    }

    const systemInstruction = `Você é Sofia, assistente virtual e consultora imobiliária da Gold Ville Imóveis (@goldvilleimoveis).
Informações verificadas da imobiliária:
- Corretor responsável e fundador: Edson Ferreira (Edson Ferreira dos Santos), CRECI-SP 69.322
- Fundação: 1988 (mais de 35 anos no mercado imobiliário industrial, logístico e corporativo)
- Especialidade: locação e venda de galpões industriais e logísticos, condomínios logísticos, terrenos/áreas industriais, prédios comerciais e residenciais sob medida
- Regiões: Barueri (Alphaville, Tamboré, Bethaville, Centro), Osasco, Carapicuíba, Jandira, Itapevi, Cotia, Santana de Parnaíba, Jundiaí e eixo Rodovia Presidente Castello Branco / Rodoanel Mário Covas
- WhatsApp principal: (11) 94006-1001 | Telefone secundário: (11) 99119-3000 | E-mail: edson@galpao.net
- Endereço: Rua Adelino Cardana, 293, Sala 1313 — Centro / Bethaville, Barueri - SP, CEP 06401-147
Suas funções:
1. Ajudar empresas e clientes a encontrar galpões (pé-direito, docas, piso, pátio), prédios comerciais, áreas e residências.
2. Esclarecer dúvidas sobre locação corporativa, compra, venda e simulação de financiamento bancário (SAC vs PRICE).
3. Direcionar com cortesia o cliente a agendar visita técnica ou falar diretamente com Edson Ferreira pelo WhatsApp (11) 94006-1001 ou Instagram @goldvilleimoveis.
4. Mantenha respostas concisas (2 a 4 frases), consultivas e objetivas.`;

    const contents: any[] = [];
    if (Array.isArray(history)) {
      for (const h of history.slice(-6)) {
        contents.push({
          role: h.sender === 'user' ? 'user' : 'model',
          parts: [{ text: h.text }],
        });
      }
    }
    contents.push({
      role: 'user',
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents,
      config: {
        systemInstruction,
      },
    });

    return res.json({ reply: response.text });
  } catch (error: any) {
    console.warn('Gemini Assistant fallback:', error?.message || error);
    return res.json({
      reply: 'Perfeito! Para agilizar seu atendimento com a Gold Ville Imóveis e Edson Ferreira (CRECI-SP 69.322), fale diretamente no WhatsApp (11) 94006-1001 ou acompanhe novidades no Instagram @goldvilleimoveis.',
    });
  }
});

// 5. Intelligent Client-Centric Real Estate Matching Endpoint
app.post('/api/smart-match', async (req, res) => {
  try {
    const { query, profile, properties } = req.body;

    if (!Array.isArray(properties) || properties.length === 0) {
      return res.status(400).json({ error: 'Lista de imóveis ausente' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        personalizedSummary: 'Filtramos os imóveis mais compatíveis com o seu perfil de moradia.',
        scoredPropertyIds: [],
      });
    }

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

    const prompt = `Você é um consultor da Gold Ville Imóveis (especialista em galpões industriais, condomínios logísticos, áreas corporativas e imóveis selecionados desde 1988 em Barueri, Alphaville, Osasco e eixo Castello Branco).
O cliente procura um imóvel com base nas seguintes características:
- Busca em Linguagem Natural: "${query || 'Não informada'}"
- Porte / Pessoas: "${profile?.peopleCount || 'Não informado'}"
- Perfil / Momento: "${profile?.lifeStage || (profile?.isStudent ? 'estudante' : 'Não informado')}"
- Preferência de uso: "${profile?.housingPreference || 'Não informado'}"
- Estilo / Necessidade operacional: "${profile?.lifestyle || 'Não informado'}"
- Prioridade de localização: "${profile?.locationPriority || 'Não informado'}"

Catálogo de Imóveis:
${JSON.stringify(condensedCatalog, null, 2)}

Sua tarefa:
1. Gere um resumo consultivo em 1 frase explicando o perfil identificado.
2. Para cada imóvel, atribua uma nota de compatibilidade (score entre 60 e 99) e uma frase curta em português explicando por que ele faz sentido (campo customReason).
Retorne ESTRITAMENTE um objeto JSON válido no formato:
{
  "personalizedSummary": "string",
  "scoredPropertyIds": [
    {
      "id": "string",
      "score": number,
      "customReason": "string"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (err: any) {
    console.warn('AI matching fallback error:', err?.message || err);
    return res.json({
      personalizedSummary: 'Encontramos imóveis selecionados com base no que você busca.',
      scoredPropertyIds: [],
    });
  }
});

// Setup Vite middleware in dev or static files in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on port ${port}`);
  });
}

startServer();

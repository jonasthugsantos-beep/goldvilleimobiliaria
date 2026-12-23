export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    return res.status(405).send('Method not allowed');
  }

  try {
    const imageUrl = (req.query?.url as string) || new URL(req.url, 'http://localhost').searchParams.get('url');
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
    return res.status(200).send(Buffer.from(buffer));
  } catch (error: any) {
    return res.status(500).send(error?.message || 'Erro no proxy de imagem');
  }
}

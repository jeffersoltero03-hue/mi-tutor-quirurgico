export default async function handler(req, res) {
  // Configuración de seguridad (CORS) para permitir que Typebot se conecte sin bloqueos
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  // Si Typebot hace una pre-verificación (común en navegadores), responder que todo está OK
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Solo aceptar solicitudes POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  // 1. Tomar la clave API que estará oculta de forma segura en Vercel
  const API_KEY = process.env.GEMINI_API_KEY;

  // 2. Extraer el mensaje del alumno que Typebot envía
  const mensaje_alumno = req.body.mensaje_alumno || "";

  // 3. Preparar la conexión con Google Gemini
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

  const payload = {
    contents: [{
      parts: [{
        text: `Eres un tutor académico de Instrumentación Quirúrgica. Responde a esta duda del alumno usando Aprendizaje Basado en Problemas. Hazle una pregunta de análisis, no le des la respuesta directa. Duda del alumno: ${mensaje_alumno}`
      }]
    }]
  };

  // 4. Enviar la consulta a Google y devolver la respuesta a Typebot
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ error: 'Error de conexión con Gemini' });
  }
}

import "dotenv/config";
import express from "express";
import Groq from "groq-sdk";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

console.log("API KEY:", process.env.GROQ_API_KEY ? "OK" : "NO DEFINIDA");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

app.post("/api/generar", async (req, res) => {
  const { contexto } = req.body;

  // Validación básica
  if (!contexto || contexto.trim() === "") {
    return res.status(400).json({
      success: false,
      message: "No se envió contexto",
    });
  }

  try {
    const chat = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      temperature: 0.3, // 🔥 MUY IMPORTANTE: baja el relleno
      max_tokens: 70,   // evita textos largos
      messages: [
        {
          role: "system",
          content: `
Eres una persona real escribiendo un post corto en redes sociales.
Habla en primera persona.
Sé humano y honesto.
Muestra emoción, pero sin exagerar.
NO adornes.
NO reflexiones.
NO motives.
NO enseñes.
NO generalices.
NO des consejos.
NO cierres bonito.
NO suenes poético.
Máximo 1 oración.
Lenguaje simple, cotidiano y sincero.
`
        },
        {
          role: "user",
          content: `Situación real: ${contexto}`
        }
      ],
    });

    res.json({
      success: true,
      publicacion: chat.choices[0].message.content.trim(),
    });

  } catch (err) {
    console.error("ERROR GROQ:", err);
    res.status(500).json({
      success: false,
      message: "Error del agente",
    });
  }
});

/* 👇 SOLO LOCAL */
if (process.env.NODE_ENV !== "production") {
  const PORT = 3000;
  app.listen(PORT, () => {
    console.log("Backend agente corriendo en http://localhost:" + PORT);
  });
}

export default app;

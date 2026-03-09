import express from "express";
import OpenAI from "openai";

const app = express();
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.get("/", (req, res) => {
  res.send("Jarvis backend is running");
});

app.post("/webhook", async (req, res) => {
  const version = req.body?.version || "1.0";
  const userText =
    req.body?.request?.original_utterance?.trim() ||
    req.body?.request?.command?.trim() ||
    "";

  try {
    if (!userText) {
      return res.json({
        response: {
          text: "Джарвис на связи. Задайте вопрос.",
          end_session: false
        },
        version
      });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content:
            "Ты Джарвис — голосовой ассистент. Отвечай коротко и понятно для озвучки."
        },
        {
          role: "user",
          content: userText
        }
      ],
      max_tokens: 120
    });

    const reply =
      completion.choices?.[0]?.message?.content || "Не удалось сформировать ответ.";

    return res.json({
      response: {
        text: reply,
        end_session: false
      },
      version
    });

  } catch (error) {
    console.error("OpenAI error:", error.message);

    return res.json({
      response: {
        text: "Сервис Джарвиса временно недоступен. Попробуйте чуть позже.",
        end_session: false
      },
      version
    });
  }
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

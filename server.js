import express from "express";
import OpenAI from "openai";

const app = express();
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.post("/webhook", async (req, res) => {
  try {

    const userText = req.body.request.original_utterance;

    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        { role: "system", content: "Ты голосовой ассистент Джарвис. Отвечай коротко и понятно для озвучки." },
        { role: "user", content: userText }
      ]
    });

    const reply = response.choices[0].message.content;

    res.json({
      response: {
        text: reply,
        end_session: false
      },
      version: req.body.version
    });

  } catch (error) {
    console.error(error);

    res.json({
      response: {
        text: "Произошла ошибка при обращении к Джарвису.",
        end_session: false
      },
      version: req.body.version
    });
  }
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

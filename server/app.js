const express = require("express");
const http = require("http");
const WebSocket = require("ws");

const app = express();
const server = http.createServer(app);

// Attach WebSocket server to HTTP server
const wss = new WebSocket.Server({ server });

app.get("/", (_req, res) => {
  res.send("WebSocket audio server running");
});

wss.on("connection", (ws, req) => {
  console.log("WebSocket connected:", req.socket.remoteAddress);

  ws.on("message", async (data, isBinary) => {
    if (isBinary) {
      // MediaRecorder sends binary audio chunks
      console.log("Received audio chunk:", data.length, "bytes");

      const text = await mockGoogleSpeechToText(data);

      const response = await mockLLM(text);

      ws.send(JSON.stringify(response));

      // Example: forward to STT engine or buffer it
      // sttStream.write(data);
    } else {
      // Text / JSON control messages
      try {
        const msg = JSON.parse(data.toString());
        console.log("Control message:", msg);
      } catch {
        console.log("Text message:", data.toString());
      }
    }
  });

  ws.on("close", () => {
    console.log("WebSocket disconnected");
  });

  ws.on("error", (err) => {
    console.error("WebSocket error:", err);
  });
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

async function mockGoogleSpeechToText(audioBlob) {
  try {
    const arrayText = [
      "Hello, world!",
      "How are you?",
      "I'm fine, thank you!",
      "What's your name?",
      "My name is John Doe.",
      "What's your age?",
      "I'm 20 years old.",
      "What's your gender?",
      "I'm male.",
    ];

    const randomText = arrayText[Math.floor(Math.random() * arrayText.length)];

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(randomText);
      }, 1000);
    });
  } catch (error) {
    console.error("Error in mockGoogleSpeechToText:", error);
    return "Sorry, I'm having trouble transcribing the audio.";
  }
}

async function mockLLM(
  text,
  inputLanguage = "en",
  targetLanguage = "ru",
  previousContext = ""
) {
  try {
    const arrayResponseText = [
      "Hello, how are you?",
      "I'm fine, thank you!",
      "What's your name?",
      "My name is John Doe.",
      "What's your age?",
      "I'm 20 years old.",
      "What's your gender?",
      "I'm male.",
    ];

    const context = `
        You are a language translator. You are given a text and you need to translate it to the target language.
        
        your input text language is ${inputLanguage}
        your target language is ${targetLanguage}
        previous context text: ${previousContext}
        
        RULES:
        - You need to translate the text to the target language.
        - Just translate the current text, don't add any other text.
        - Do no modify the text, just translate it.
        ${text}
        `;

    const randomResponseText =
      arrayResponseText[Math.floor(Math.random() * arrayResponseText.length)];

    return {
      text: randomResponseText,
      sentiment: "positive",
      intent: "greeting",
      entities: ["John Doe"],
    };
  } catch (error) {
    console.error("Error in mockLLM:", error);
    return {
      text: "Sorry, I'm having trouble translating the text.",
      message: error.message,
      sentiment: "negative",
      intent: "error",
      entities: [],
    };
  }
}

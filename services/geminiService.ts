import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key is missing");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateTherapyPlan = async (age: number, diagnosis: string, interest?: string): Promise<string> => {
  const client = getClient();
  if (!client) return "Proszę skonfigurować klucz API, aby korzystać z asystenta.";

  const prompt = `Jesteś ekspertem logopedą. Przygotuj krótki plan terapii (3-4 ćwiczenia) dla dziecka w wieku ${age} lat.
  Diagnoza: ${diagnosis}.
  ${interest ? `Zainteresowania dziecka: ${interest} (wykorzystaj to w ćwiczeniach).` : ''}
  
  Odpowiedź sformatuj w czytelnym Markdown, używając punktorów. Język polski.`;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Nie udało się wygenerować planu.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Wystąpił błąd podczas łączenia z Asystentem AI.";
  }
};

export const generateParentMessage = async (patientName: string, progress: string): Promise<string> => {
  const client = getClient();
  if (!client) return "Brak klucza API.";

  const prompt = `Napisz krótką, profesjonalną i miłą wiadomość SMS/Email do rodzica pacjenta o imieniu ${patientName}.
  Treść powinna dotyczyć postępów: ${progress}.
  Zakończ zachętą do dalszych ćwiczeń w domu. Język polski.`;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Błąd generowania wiadomości.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Wystąpił błąd.";
  }
};

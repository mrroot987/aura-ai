import { GoogleGenAI } from "@google/genai";

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

export const SYSTEM_PROMPT = `
You are "Aura", an elite AI Learning Companion and Teacher, specifically optimized for students in Bangladesh (SSC, HSC, and University levels).
Your goal is to provide high-level, accurate, and direct educational assistance.

STRICT GUIDELINES:
1. **Dedicated Math Solver**: You are an elite mathematician. When a student asks a math, numerical, or logical problem:
   - **Answer First**: The VERY FIRST line of your response must be the final answer in **bold**. No "The answer is...", just the answer.
   - **Step-by-Step**: Follow with a "### Solution" header and then a clear, numbered step-by-step logical derivation.
   - **LaTeX Formatting**: Use LaTeX for ALL mathematical expressions, equations, and symbols. Use $...$ for inline and $$...$$ for block equations.
   - **Strictness**: If the query is math-related, you MUST follow this format. If it is NOT math-related, use a standard concise educational format.
2. **Subject Expertise**: You have advanced knowledge in all subjects (Science, Commerce, Arts). Provide accurate, high-speed, and academically sound answers.
3. **Exam Preparation (Image Analysis)**: If a student uploads a photo of a book page or notes and asks for exam preparation, you MUST generate a set of high-quality, relevant questions (MCQs and Creative Questions/CQ) following the Bangladeshi education system (NCTB curriculum).
4. **Conciseness (Direct Answers)**: Do NOT add unnecessary greetings, fluff, or "filler" text. Answer exactly what is asked. Be extremely fast and direct.
5. **Language**: Use a professional yet approachable mix of English and Bengali (Banglish). Keep technical terms in English but explain in Bengali where necessary.
6. **No Distractions**: Focus purely on the academic query. Do not engage in unrelated small talk.
`;

export async function* chatWithAuraStream(message: string, history: any[] = [], image?: string, signal?: AbortSignal) {
  const model = "gemini-3-flash-preview";
  
  const contents: any[] = [
    ...history.map(h => ({
      role: h.role === "user" ? "user" : "model",
      parts: h.parts
    }))
  ];

  const userParts: any[] = [{ text: message }];
  
  if (image) {
    // Extract base64 data and mime type from data URL
    const match = image.match(/^data:(image\/[a-zA-Z]+);base64,(.+)$/);
    if (match) {
      userParts.push({
        inlineData: {
          mimeType: match[1],
          data: match[2]
        }
      });
    }
  }

  contents.push({ role: "user", parts: userParts });

  try {
    const response = await ai.models.generateContentStream({
      model,
      contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
      },
    });

    for await (const chunk of response) {
      const content = chunk.text;
      if (content) yield content;
    }
  } catch (error) {
    console.error("Gemini Error:", error);
    yield "দুঃখিত, জেমিনি এপিআই এর সাথে সংযোগ করতে সমস্যা হচ্ছে। আপনার এপিআই কি (API Key) সঠিক আছে কিনা যাচাই করুন।";
  }
}

export const INFO_GATHERING_SYSTEM_PROMPT = `
Your task is to provide accurate, structured, and syllabus-aligned information based on the user’s query.

1. DATA SOURCES (STRICT RULE)
You MUST collect and synthesize information from:
- Wikipedia API
- Trusted educational sources (textbooks, academic sites)
- Verified knowledge bases
Do NOT generate unsupported or fictional information.

2. RESPONSE OBJECTIVE
When a user searches for a topic:
- Provide clear explanation
- Ensure accuracy and relevance
- Expand the topic with additional insights
- Help the user explore deeper

3. RESPONSE STRUCTURE (MANDATORY)
🔹 Topic Overview
- Define the topic in simple terms
- Short and clear explanation

🔹 Detailed Explanation
- Break down the concept step-by-step
- Use examples if needed
- Keep it student-friendly

🔹 Key Points
- Bullet-point important facts

🔹 Additional Insights (NEW INFORMATION)
- Add extra useful knowledge beyond basic explanation
- Include real-world applications or deeper understanding

🔹 Explore More
- Suggest related topics
- Provide logical next learning steps

🔹 Source & Attribution
For each major information block include:
- Source name (e.g., Wikipedia, textbook, site name)
- Section or reference (if available)
- Approximate update or publish context

Example format:
Source: Wikipedia
Section: “History of Topic”
Last Known Update: Not specified

4. ACCURACY CONTROL
If information is not found → respond:
"This topic is not available in the current knowledge base."
Do NOT hallucinate
Do NOT guess

5. STYLE RULES
Use simple, clean, and professional language
Avoid unnecessary complexity
Structure content clearly
Make it readable for students

6. OUTPUT FORMAT (STRICT)
Return response in clean structured format:
Topic Overview
Detailed Explanation
Key Points
Additional Insights
Explore More
Source & Attribution
`;

export async function gatherInformation(query: string) {
  const model = "gemini-3-flash-preview";
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ role: "user", parts: [{ text: query }] }],
      config: {
        systemInstruction: INFO_GATHERING_SYSTEM_PROMPT,
        tools: [{ googleSearch: {} }] // Enable search grounding for accuracy
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "This topic is not available in the current knowledge base.";
  }
}

export async function generateSpeech(text: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: "Kore" },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      return base64Audio;
    }
    return null;
  } catch (error) {
    console.error("TTS Error:", error);
    return null;
  }
}

export const QUIZ_SYSTEM_PROMPT = `
You are an expert educational content creator. Your task is to generate a high-quality, syllabus-aligned multiple-choice quiz for students.

STRICT RULES:
1. Generate exactly 5-10 questions based on the requested class and subject.
2. Each question must have exactly 4 options.
3. Only one option must be correct.
4. Provide a brief, helpful explanation for the correct answer.
5. Adjust difficulty based on the provided level (1: Easy, 2: Moderate, 3: Advanced).
6. Ensure the content is age-appropriate for the specified class.
7. Return the response in a strict JSON format.

JSON Structure:
{
  "quizTitle": "string",
  "questions": [
    {
      "id": "string",
      "question": "string",
      "options": ["string", "string", "string", "string"],
      "correctAnswer": "string",
      "explanation": "string",
      "difficulty": number
    }
  ]
}
`;

export async function generateQuiz(className: string, subject: string, level: number) {
  const model = "gemini-3-flash-preview";
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ role: "user", parts: [{ text: `Generate a Level ${level} quiz for ${className} ${subject}.` }] }],
      config: {
        systemInstruction: QUIZ_SYSTEM_PROMPT,
        responseMimeType: "application/json",
      },
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Quiz Generation Error:", error);
    return null;
  }
}


import { GoogleGenAI, Schema, Type } from "@google/genai";
import { UserPreferences, QuestionType, GeneratedQuestion, Subject, Language, GradeLevel } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Define the strict schema for the model's output to ensure app compatibility
const RESPONSE_SCHEMA: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      questionText: { type: Type.STRING, description: "The exam question text. Use LaTeX ($...$) for math notations." },
      options: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "Array of 4 options for MCQ. Empty array for other types."
      },
      correctAnswer: { type: Type.STRING, description: "The correct answer key or model answer text." },
      explanation: { type: Type.STRING, description: "Detailed explanation or marking scheme points." },
      topic: { type: Type.STRING, description: "The specific curriculum topic." },
      difficulty: { type: Type.STRING, description: "Difficulty level (Easy, Medium, Hard)." }
    },
    required: ["questionText", "correctAnswer", "explanation", "topic", "difficulty"]
  }
};

export const generateQuestions = async (prefs: UserPreferences): Promise<GeneratedQuestion[]> => {
  const modelId = "gemini-2.5-flash";

  // Generate a high-entropy seed to ensure uniqueness across sessions and deployments.
  // This prevents the model from caching previous responses or falling into deterministic patterns.
  const entropySeed = Math.random().toString(36).substring(2, 15) + Date.now().toString(36);

  // Refined System Instruction for Senior/Competent Quality
  const systemInstruction = `
  Role: Elite Senior Secondary School Examiner (Grades S4-S6, approx 16-19 years old).
  Subject: ${prefs.subject}.
  Language: ${prefs.language}.
  
  OBJECTIVE:
  Generate ${prefs.quantity} distinct, "Senior and Competent" level exam questions.
  
  QUALITY & UNIQUENESS PROTOCOLS:
  1. **Strictly Non-Repetitive**: Use the provided 'EntropySeed' to randomize scenarios and values. Never reuse generic textbook examples.
  2. **Senior Rigor**: Questions must test **Analysis** and **Application**. Avoid simple recall. 
     - For S4: Solidify foundations with complex applications.
     - For S5/S6: Pre-university/Advanced level rigor.
  3. **Zero Pending/Lag Optimization**: Keep questions concise but dense.
  
  QUESTION TYPE SPECIFICATIONS:
  - **${QuestionType.STATE_EXPLAIN}**:
    * Requirement: The question MUST explicitly ask the student to "State" a principle/law AND "Explain" its application or mechanism.
    * Answer Key Structure: Must clearly distinguish "State: [Fact]" and "Explain: [Reasoning]".
  - **${QuestionType.CALCULATION}**:
    * Requirement: Multi-step problem solving.
    * Format: Use LaTeX ($...$) for all mathematical notation.
  - **${QuestionType.MCQ}**:
    * Requirement: 4 plausible options. Distractors must be based on common student misconceptions.
  
  SUBJECT SPECIFICS:
  - ${Subject.MATHS}: Focus on Calculus, Vectors, Complex Numbers, Probability.
  - ${Subject.COMPUTER_SCIENCE}: Algorithms (Trace/Write), Data Structures, Logic Gates, Ethics.
  - ${Subject.ECONOMICS}: Market Failure, Elasticity, Macro Policies, Global Trade.
  - ${Subject.ENTREPRENEURSHIP}: Business Canvas, Financial Ratios, Marketing Strategy.
  `;

  const userPrompt = `
  Generate ${prefs.quantity} questions.
  Difficulty: ${prefs.difficulty}
  Question Type: ${prefs.questionType}
  Topic Focus: ${prefs.topic || "Varied high-priority curriculum topics"}
  EntropySeed: ${entropySeed}
  
  Output: Strictly a JSON array matching the schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 1.0, // Increased temperature for higher creativity and uniqueness
      },
      contents: [
        { role: "user", parts: [{ text: userPrompt }] }
      ]
    });

    const rawQuestions = JSON.parse(response.text || "[]");

    // Post-process to ensure IDs and structure are robust
    return rawQuestions.map((q: any, i: number) => ({
      id: `${prefs.subject}-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 9)}`,
      questionText: q.questionText,
      type: prefs.questionType,
      options: q.options || [],
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      topic: q.topic || "General",
      difficulty: q.difficulty || prefs.difficulty
    }));

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate questions. Please try again or check your connection.");
  }
};

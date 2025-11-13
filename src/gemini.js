import { VertexAI } from '@google-cloud/vertexai';

const vertexAI = new VertexAI({ project: 'AIzaSyBpvowvJ8R2fk_zl3hnsD5kg31PQZCM2A8', location: 'us-central1' });
const model = vertexAI.getGenerativeModel({ model: 'gemini-1.0-pro' });

export async function askGemini(prompt) {
  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: prompt }] }]
  });
  return result.candidates[0].content.parts[0].text;
}
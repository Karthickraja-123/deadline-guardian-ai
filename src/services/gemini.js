import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(
  import.meta.env.VITE_GEMINI_API_KEY
);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

export async function analyzeTaskRisk(task, deadline, priority) {

  const prompt = `
You are Deadline Guardian AI, an expert AI Productivity Coach.

Analyze the following task.

Task Name:
${task}

Deadline:
${deadline}

Priority:
${priority}

Provide the response exactly in this format.

🛡 Risk Score:
(Low / Medium / High)

📌 Reason:
Explain why this task has this risk level.

📅 Today's Plan:
Give 3 action points.

📅 Tomorrow's Plan:
Give 3 action points.

🚨 Emergency Rescue Plan:
If the deadline is close, explain how to recover.

💡 Productivity Tips:
Give 3 practical tips.

⏱ Estimated Completion Time:
Estimate the total time required.

🎯 Motivation:
End with one motivational sentence.

Keep the response professional, practical, and under 250 words.
`;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error("Gemini Error:", error);
    return "❌ Unable to analyze the task. Please try again.";
  }
}
export async function getDailyAdvice(tasks) {

  const prompt = `
You are Deadline Guardian AI.

These are today's tasks:

${tasks}

Provide:

1. Today's highest priority task
2. Best order to complete all tasks
3. Suggested time schedule
4. Three productivity tips

Keep the response short and professional.
`;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error(error);
    return "Unable to generate AI recommendations.";
  }
}
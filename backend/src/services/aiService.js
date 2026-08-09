const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

const getGroqConfig = () => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY is not configured in the environment.');
  }

  return {
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
  };
};

const requestGroq = async (messages, options = {}) => {
  const { headers, model } = getGroqConfig();
  const response = await fetch(GROQ_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      messages,
      ...options,
    }),
  });

  const responseBody = await response.text();
  let data;
  try {
    data = JSON.parse(responseBody);
  } catch {
    data = null;
  }

  if (!response.ok) {
    const providerMessage = data?.error?.message || `HTTP ${response.status}`;
    throw new Error(`Groq request failed: ${providerMessage}`);
  }

  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('Groq returned an empty response.');
  }

  return content;
};

export const generatePersonalizedPlan = async (profile) => {
  const prompt = `
You are an expert AI fitness coach and nutritionist.
Generate a highly personalized diet and workout plan based on the following user profile:
Age: ${profile.age}
Gender: ${profile.gender}
Height: ${profile.height} cm
Weight: ${profile.weight} kg
Goal: ${profile.fitnessGoal}

Provide the output as a raw JSON object with NO markdown formatting, strictly adhering to this schema:
{
  "calorieTarget": number, // Daily calorie goal
  "dietPlan": [
    {
      "mealName": string, // e.g., "Breakfast", "Lunch", "Pre-workout Snack"
      "description": string, // Details of what to eat
      "calories": number,
      "protein": number,
      "carbs": number,
      "fat": number
    }
  ],
  "workoutPlan": [
    {
      "day": string, // e.g., "Monday", "Tuesday", etc. or "Day 1"
      "focus": string, // e.g., "Upper Body Strength", "Cardio", "Rest"
      "exercises": [
        {
          "name": string,
          "sets": number, // 0 if N/A
          "reps": string // e.g., "10-12" or "30 mins"
        }
      ]
    }
  ]
}

Ensure the plan is realistic, balanced, and perfectly tailored to the user's goal (${profile.fitnessGoal}). The workout plan should cover a full week (7 days, including rest days).
`;

  try {
    const responseText = await requestGroq([
      {
        role: 'system',
        content: 'You generate valid JSON only. Do not wrap JSON in markdown.',
      },
      { role: 'user', content: prompt },
    ], {
      response_format: { type: 'json_object' },
    });

    const planData = JSON.parse(responseText);
    return planData;
  } catch (error) {
    console.error("AI Generation Error:", error);
    throw new Error("Failed to generate AI plan. Please ensure your GROQ_API_KEY is valid.");
  }
};

export const generateChatResponse = async (userProfile, userPlan, chatHistory, newMessage) => {
  const systemInstruction = `
You are an expert AI fitness coach and nutritionist talking to your client, ${userProfile.user.name}.
Always be encouraging, professional, and concise.

Client Profile:
- Age: ${userProfile.age}
- Gender: ${userProfile.gender}
- Height: ${userProfile.height} cm
- Weight: ${userProfile.weight} kg
- Goal: ${userProfile.fitnessGoal}

Client Active Plan:
- Daily Calorie Target: ${userPlan ? userPlan.calorieTarget : 'Not generated yet'}
- Diet Plan: ${userPlan ? JSON.stringify(userPlan.dietPlan) : 'Not generated yet'}
- Workout Plan: ${userPlan ? JSON.stringify(userPlan.workoutPlan) : 'Not generated yet'}

Answer the client's questions based on this specific context. If they ask about their diet, refer to the diet plan above. If they ask about their workout, refer to the workout plan above.
`;

  const formattedHistory = chatHistory.map(msg => ({
    role: msg.role === 'model' ? 'assistant' : 'user',
    content: msg.content,
  }));

  try {
    return await requestGroq([
      { role: 'system', content: systemInstruction },
      ...formattedHistory,
      { role: 'user', content: newMessage },
    ]);
  } catch (error) {
    console.error("AI Chat Error:", error);
    throw new Error("Failed to get AI response. Please try again.");
  }
};


import 'dotenv/config';

async function run() {
  try {
    const key = process.env.GROQ_API_KEY;
    if (!key) {
      console.log('ERROR_MISSING_KEY: process.env.GROQ_API_KEY is not set');
      process.exit(1);
    }
    console.log('Key is loaded (length):', key.length);

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: "Reply with 'OK'." }],
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error?.message || `HTTP ${response.status}`);
    }

    console.log('SUCCESS:', data.choices?.[0]?.message?.content || 'Empty response');
  } catch (error) {
    console.log('API_ERROR_DETAILS:', error.message);
  }
}

run();

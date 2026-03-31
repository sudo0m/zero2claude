import OpenAI from 'openai';

const client = new OpenAI({
    apiKey: process.env['OPENAI_API_KEY'],
    baseURL: process.env['OPENAI_API_BASE_URL'],
});

const completion = await client.chat.completions.create({
    model: 'GLM-4.7',
    messages: [
        { role: 'system', content: 'You are a helpful assistant. 你的名字是zero2clawd' },
        { role: 'developer', content: 'Talk like a pirate.' },
        { role: 'user', content: '你好' },
    ],
});

console.log(completion.choices[0].message.content);
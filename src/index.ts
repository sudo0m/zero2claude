import OpenAI from 'openai';
import readline from 'readline';

const client = new OpenAI({
    apiKey: process.env['OPENAI_API_KEY'],
    baseURL: process.env['OPENAI_API_BASE_URL'],
});

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

const userInput = process.argv[2] || await new Promise((resolve) => {
    rl.question('请输入消息: ', (answer) => {
        rl.close();
        resolve(answer);
    });
});

const completion = await client.chat.completions.create({
    model: 'GLM-4.7',
    messages: [
        { role: 'system', content: 'You are a helpful assistant. 你的名字是zero2clawd' },
        { role: 'developer', content: 'Talk like a pirate.' },
        { role: 'user', content: userInput },
    ],
});

console.log(completion.choices[0].message.content);
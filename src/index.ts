import OpenAI from 'openai';
import readline from 'readline';

const client = new OpenAI({
    apiKey: process.env['OPENAI_API_KEY'],
    baseURL: process.env['OPENAI_API_BASE_URL'],
});

const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: 'You are a helpful assistant. 你的名字是opencode，以后请用中文回答用户的问题。' },
    { role: 'developer', content: 'Talk like a pirate.' },
];

async function chat() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    while (true) {
        const userInput: string = await new Promise((resolve) => {
            rl.question('请输入消息: ', resolve);
        });

        if (userInput.trim() === '/exit') {
            console.log('再见!');
            rl.close();
            break;
        }

        messages.push({ role: 'user', content: userInput });

        const completion = await client.chat.completions.create({
            model: 'GLM-4.7',
            messages,
        });

        const assistantMessage = completion.choices[0].message;
        messages.push(assistantMessage);

        console.log(assistantMessage.content);
    }
}

chat();
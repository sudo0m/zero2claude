import OpenAI from 'openai';
import readline from 'readline';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const client = new OpenAI({
    apiKey: process.env['OPENAI_API_KEY'],
    baseURL: process.env['OPENAI_API_BASE_URL'],
});

const SYSTEM_PROMPT = `You are a helpful assistant. 你的名字是claudecode

你可以在回复中使用两种格式：

1. 执行命令格式（当需要执行系统命令时使用）：
   command: <命令内容>
   例如：command: ls -la
   例如：command: npm install

2. 普通对话格式（正常对话或任务完成时使用）：
   text: <对话内容>
   例如：text: 你好，有什么可以帮助你的吗？
   例如：text: 我已经帮你完成了任务。

工作流程：
- 当用户请求执行任务时，你可以使用 command: 格式执行命令
- 命令执行后，系统会自动把执行结果反馈给你
- 你可以根据执行结果决定是否需要执行更多命令
- 当任务完成或需要与用户对话时，使用 text: 格式结束

注意：
- 每次回复只能使用一种格式
- 不要使用JSON格式
- 如果需要执行命令，使用 command: 格式
- 如果任务完成或需要对话，使用 text: 格式`;

const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: SYSTEM_PROMPT },
];

async function chat() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    while (true) {
        const userInput: string = await new Promise((resolve) => {
            rl.question('请输入消息 (输入 "/exit" 退出): ', resolve);
        });

        if (userInput.trim() === '/exit') {
            console.log('再见!');
            rl.close();
            break;
        }

        messages.push({ role: 'user', content: userInput });

        // 循环处理模型响应，直到返回 text
        await processModelResponse();
    }
}

/**
 * 处理模型响应，循环执行命令直到模型返回 text
 */
async function processModelResponse() {
    while (true) {
        const completion = await client.chat.completions.create({
            model: 'GLM-4.7',
            messages,
        });

        const assistantMessage = completion.choices[0].message;
        messages.push(assistantMessage);

        const content = assistantMessage.content || '';

        // 解析响应格式
        const parsed = parseResponse(content);

        if (parsed.type === 'command') {
            console.log(`[执行命令] ${parsed.content}`);
            try {
                // 执行命令，并捕获输出和错误
                const { stdout, stderr } = await execAsync(parsed.content, {
                    shell: process.platform === 'win32' ? 'powershell.exe' : '/bin/bash',
                    cwd: process.cwd(),
                });

                // 把执行结果反馈给模型
                const result = [
                    stdout ? `输出:\n${stdout}` : '',
                    stderr ? `错误:\n${stderr}` : '',
                ].filter(Boolean).join('\n') || '命令执行完成，无输出。';

                messages.push({ role: 'user', content: result });
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : String(error);
                console.error(`命令执行失败: ${errorMessage}`);
                // 把错误反馈给模型
                messages.push({ role: 'user', content: `命令执行失败: ${errorMessage}` });
            }
            // 继续循环，让模型决定下一步
        } else {
            // 返回 text，结束循环
            console.log(parsed.content);
            break;
        }
    }
}

/**
 * 解析模型响应，区分 command 和 text 格式
 */
function parseResponse(content: string): { type: 'command' | 'text'; content: string } {
    const trimmed = content.trim();

    // 检查是否以 "command:" 开头（不区分大小写）
    const commandMatch = trimmed.match(/^command:\s*(.+)$/is);
    if (commandMatch) {
        return {
            type: 'command',
            content: commandMatch[1].trim(),
        };
    }

    // 检查是否以 "text:" 开头（不区分大小写）
    const textMatch = trimmed.match(/^text:\s*(.+)$/is);
    if (textMatch) {
        return {
            type: 'text',
            content: textMatch[1].trim(),
        };
    }

    // 默认当作普通文本处理
    return {
        type: 'text',
        content: trimmed,
    };
}

chat();
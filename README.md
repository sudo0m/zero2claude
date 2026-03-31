# zero2claude

从零开始编写一个基础版 AI Coding Agent，理解 Claude Code 等工具的底层原理。

> 练手项目，探索 AI Agent 如何自主执行任务。

## 工作原理

1. 用户用自然语言描述任务
2. AI 决定是执行命令 (`command:`) 还是回复 (`text:`)
3. 命令执行结果反馈给 AI
4. AI 循环迭代直到任务完成

## 快速开始

```bash
# 安装依赖
npm install

# 创建 .env 文件
OPENAI_API_KEY=your_api_key
OPENAI_API_BASE_URL=your_base_url

# 运行
npm start
```

## 使用示例

```
请输入消息: 列出当前目录的文件
[执行命令] ls -la
输出:
...

请输入消息: 帮我创建一个 hello.txt 文件
[执行命令] echo "hello" > hello.txt
text: 已帮你创建 hello.txt 文件

输入 /exit 退出
```

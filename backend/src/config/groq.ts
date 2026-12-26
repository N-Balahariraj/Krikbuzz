import Groq from "groq-sdk";

const groq = new Groq();

const MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];

export async function askGroq(prompt: string): Promise<string> {
    for (const model of MODELS) {
        try {
            const result = await groq.chat.completions.create({
                model,
                messages: [{ role: "user", content: prompt }],
            });
            const text = result.choices[0]?.message.content;
            if (text) return text;
        } catch (error) {
            console.error(`${model} failed:`, error);
        }
    }
    throw new Error("All Groq models failed");
}
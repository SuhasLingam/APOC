import * as fs from "fs";
import * as dotenv from "dotenv";
import { OpenRouter } from "@openrouter/sdk";

dotenv.config();

export async function generateAITest(userPrompt?: string) {
    if (!userPrompt) {
        throw new Error("No prompt was provided by the user.");
    }
    const graphqlEndpoint = process.env.GRAPHQL_ENDPOINT;
    if (!graphqlEndpoint) {
        throw new Error("No GRAPHQL_ENDPOINT found in environment variables.");
    }

    let extraContext = "";
    if (fs.existsSync("graphql-context.txt")) {
        extraContext = `\nHere is the GraphQL schema, context, and available mutations/queries to use for generating the request:\n${fs.readFileSync("graphql-context.txt", "utf-8")}\n`;
    }

    const fullPrompt = `
${userPrompt}
${extraContext}
The GraphQL endpoint is at ${graphqlEndpoint}.
Write the test in TypeScript using Playwright's APIRequestContext.
You MUST use the exact syntax: \`const response = await request.post('${graphqlEndpoint}', { data });\`
Do NOT pass the URL inside an options object.
Do NOT use callbacks like \`(response) => {}\` or \`.then()\`. You MUST await the response and then write the assertions sequentially as shown above.
Do NOT use the native \`fetch()\` API.
Include assertions checking the response body and that \`response.status() === 200\`.
IMPORTANT: You MUST also include \`console.log(JSON.stringify(await response.json(), null, 2))\` in your test so the resulting GraphQL body is written to standard output for the dashboard to read.
MOST IMPORTANT: You MUST extract the specific answer scalar value that the user was looking for from the API JSON response, and print exactly: \`console.log("ANSWER: " + extractedAnswer)\`.
`;

    console.log("Sending request to OpenRouter using SDK...");

    const apiKey = process.env.OPENROUTER_API_KEY?.replace(/["']/g, "");

    if (!apiKey) {
        throw new Error("No OPENROUTER_API_KEY found in environment variables.");
    }

    const openrouter = new OpenRouter({
        apiKey: apiKey
    });

    const model = process.env.OPENROUTER_LLM || "arcee-ai/trinity-large-preview:free";

    try {
        const stream = await openrouter.chat.send({
            chatGenerationParams: {
                model: model,
                messages: [
                    {
                        role: "user",
                        content: fullPrompt
                    }
                ],
                stream: true
            }
        });

        let response = "";
        for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content;
            if (content) {
                response += content;
            }

            if (chunk.usage) {
                console.log("\nToken usage:", chunk.usage);
            }
        }

        // Strip markdown ``` blocks if the LLM provided them (handles ts, js, python, etc)
        const markdownRegex = /```[a-z]*\n([\s\S]*?)\n```/i;
        const match = response.match(markdownRegex);
        const codeToWrite = match ? match[1] : response;

        if (!fs.existsSync("tests")) {
            fs.mkdirSync("tests");
        }

        fs.writeFileSync("tests/ai-generated.spec.ts", codeToWrite);
        console.log("\nSuccessfully wrote ai-generated.spec.ts");

    } catch (error) {
        console.error("Failed to generate AI test:", error);
        throw error;
    }
}

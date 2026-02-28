import OpenAI from "openai";
import * as fs from "fs";
import * as dotenv from "dotenv";

dotenv.config();

const client = new OpenAI({

    apiKey: process.env.OPENAI_API_KEY,

});

export async function generateAITest() {

    const prompt = `
Generate Playwright GraphQL API test for createCustomer mutation.
Include assertions and best practices.
`;

    const response = await client.responses.create({

        model: "gpt-4.1-mini",
        input: prompt,

    });

    fs.writeFileSync(

        "tests/ai-generated.spec.ts",
        response.output_text

    );

}
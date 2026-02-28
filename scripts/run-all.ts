import { execSync } from "child_process";
import { generateAITest } from "../utils/ai-test-generator";
import { generateMetrics } from "../utils/dashboard-metrics";

async function runFramework() {

    console.log("Generating AI Test...");
    await generateAITest();

    console.log("Running Playwright Tests...");
    execSync("npx playwright test", { stdio: "inherit" });

    console.log("Generating Dashboard Metrics...");
    generateMetrics();

    console.log("Opening Dashboard...");
    execSync("npx playwright show-report");

}

runFramework();
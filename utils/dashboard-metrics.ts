// @ts-ignore
import * as fs from "fs";
export function generateMetrics() {

    const results = JSON.parse(
        fs.readFileSync("test-results.json", "utf-8")
    );

    let total = 0;
    let passed = 0;
    let failed = 0;

    results.suites.forEach((suite: any) => {

        suite.specs.forEach((spec: any) => {

            total++;

            if (spec.tests[0].results[0].status === "passed")
                passed++;
            else
                failed++;

        });

    });

    console.log("===== Automation Dashboard =====");

    console.log("Total:", total);
    console.log("Passed:", passed);
    console.log("Failed:", failed);
    console.log("Pass %:", ((passed / total) * 100).toFixed(2));

}
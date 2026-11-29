import { calculateRisk } from "./src/riskEngine.js";
const asset = {
  installationDate: "2000-01-01", usefulLifeYears: 30, conditionScore: 90,
  criticality: 95, loadLevel: 90, redundancy: 90, failureCount: 3
};
const result = calculateRisk(asset, []);
if (!result.riskScore || !["Critical","High","Medium","Low"].includes(result.priority)) {
  throw new Error("Risk engine test failed");
}
console.log("Risk engine smoke test passed:", result);

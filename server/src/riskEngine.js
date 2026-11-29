export function calculateRisk(asset, maintenance = []) {
  const now = new Date();
  const installed = new Date(asset.installationDate);
  const ageYears = Math.max(0, (now - installed) / (365.25 * 24 * 60 * 60 * 1000));
  const usefulLife = Math.max(1, Number(asset.usefulLifeYears || 30));
  const ageScore = Math.min(100, (ageYears / usefulLife) * 100);
  const failureScore = Math.min(100, Number(asset.failureCount || 0) * 25);

  const dueDates = maintenance.map(m => m.nextDueDate).filter(Boolean).sort();
  const nextDue = asset.nextMaintenanceDate || dueDates[0] || null;
  let maintenanceScore = 0;
  if (nextDue) {
    const days = (new Date(nextDue) - now) / (24 * 60 * 60 * 1000);
    if (days < 0) maintenanceScore = 100;
    else if (days <= 30) maintenanceScore = 50;
  }

  const condition = Number(asset.conditionScore);
  const criticality = Number(asset.criticality);
  const load = Number(asset.loadLevel);
  const redundancy = Number(asset.redundancy);

  const pof = 0.40 * condition + 0.25 * ageScore + 0.20 * failureScore + 0.15 * maintenanceScore;
  const cof = 0.60 * criticality + 0.20 * load + 0.20 * redundancy;
  const risk = (pof * cof) / 100;

  let priority = "Low";
  if (risk >= 75) priority = "Critical";
  else if (risk >= 50) priority = "High";
  else if (risk >= 25) priority = "Medium";

  let recommendation = "Continue routine monitoring";
  if (priority === "Critical") recommendation = condition >= 75 || ageScore >= 90 ? "Urgent engineering assessment; evaluate replacement" : "Urgent inspection and corrective maintenance";
  else if (priority === "High") recommendation = "Schedule condition assessment and preventive maintenance";
  else if (priority === "Medium") recommendation = "Plan inspection in the next maintenance cycle";

  const contributors = [
    { label: "Condition deterioration", score: condition, weight: 0.40 },
    { label: "Age / useful life", score: ageScore, weight: 0.25 },
    { label: "Failure history", score: failureScore, weight: 0.20 },
    { label: "Maintenance overdue", score: maintenanceScore, weight: 0.15 }
  ].sort((a,b) => (b.score*b.weight) - (a.score*a.weight));

  return {
    ageYears: Number(ageYears.toFixed(1)),
    ageScore: Number(ageScore.toFixed(1)),
    failureScore,
    maintenanceScore,
    probabilityOfFailure: Number(pof.toFixed(1)),
    consequenceOfFailure: Number(cof.toFixed(1)),
    riskScore: Number(risk.toFixed(1)),
    priority,
    recommendation,
    contributors
  };
}

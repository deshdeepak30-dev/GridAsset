# GridAsset — Research and Design Note

## Problem understanding
Electrical utilities operate geographically distributed equipment such as power transformers, circuit breakers and switchgear. They need a reliable inventory, condition and maintenance history, and a defensible way to decide which assets deserve attention first.

An inventory alone is not enough: a planner needs to consider both the likelihood of asset failure and the consequence if the asset fails. Age is relevant, but age alone is not a sufficient replacement rule. Equipment condition, failure history, operational criticality, loading and availability of backup capacity can change the order of priority.

## Research themes considered
1. **Asset management lifecycle:** asset decisions should consider performance, risk, cost and lifecycle value rather than only purchase age. ISO 55000 provides a high-level asset-management framework.
2. **Risk-based maintenance:** risk is commonly considered through likelihood/probability and consequence of failure. The prototype uses this conceptual structure.
3. **Condition assessment:** condition indicators, service history and observed defects can inform an asset health view. The prototype uses a single illustrative condition deterioration score for simplicity.
4. **Utility-specific validation:** real scoring needs asset-class-specific thresholds, utility operating data, failure records, inspection standards and engineering review.

## Design decisions
- **SQLite for the take-home prototype:** it makes the project reproducible on a developer laptop without requiring a separately installed database server. The relational schema can be migrated to PostgreSQL for deployment.
- **REST API:** separates user interface from business logic and makes the backend independently testable.
- **Risk engine in a separate service:** makes assumptions visible, testable and replaceable without rewriting the UI.
- **Synthetic seed data:** allows a reviewer to explore the entire flow immediately.
- **Risk explanation:** each priority includes its PoF, CoF, contributing factors and a suggested next action, rather than presenting an unexplained ranking.

## Prototype scoring assumptions
All component scores are normalised to 0–100. Higher scores mean greater risk.

`PoF = 0.40 × condition deterioration + 0.25 × age score + 0.20 × failure history + 0.15 × maintenance overdue`

`CoF = 0.60 × criticality + 0.20 × load importance + 0.20 × lack of redundancy`

`Risk = PoF × CoF / 100`

Age score is capped at 100 and is calculated from age divided by stated useful life. Failure history is represented as 25 points per recorded failure, capped at 100. Maintenance overdue is represented as 100 when overdue, 50 when due within 30 days, and 0 otherwise.

Risk bands: Critical ≥75; High ≥50; Medium ≥25; Low <25.

These weights, proxy variables and bands are **prototype assumptions**, not official ISO/CIGRE/IEEE formulas or universal utility thresholds. The resulting risk score is a relative prioritisation index, not a statistically calibrated probability of failure.

## Limitations and next steps
- Replace the single condition score with asset-class-specific inspection indicators and validated condition indices.
- Use historical failures and survival/statistical models to calibrate probability of failure.
- Model consequence using safety, service interruption, environmental, regulatory and financial impact.
- Add budget constraints, crew capacity, outage windows and multi-year replacement planning.
- Add role-based access, audit logs, backups, automated tests and production security.
- Validate recommendations with utility engineers before any operational use.

## References for further reading
- ISO 55000:2024, Asset management — Vocabulary, overview and principles: https://www.iso.org/standard/83053.html
- ISO 55001:2024, Asset management — Asset management system — Requirements: https://www.iso.org/standard/83054.html
- CIGRE technical publications on asset management and condition assessment: https://www.e-cigre.org/
- Electric Power Research Institute (EPRI), power delivery and asset management research: https://www.epri.com/

The references above are starting points for further research. This implementation does not claim certification or direct reproduction of any proprietary utility scoring methodology.

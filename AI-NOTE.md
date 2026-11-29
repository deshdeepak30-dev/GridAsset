# AI Usage Note

## 1. AI Tools Used

ChatGPT (OpenAI) was used as an AI development assistant throughout the development of GridAsset.

It provided assistance in the following areas:

- **Project structure:** Guidance on organizing the React + Vite frontend and Node.js + Express backend.
- **Backend development:** Assistance with REST API implementation, SQLite database operations and maintenance-record handling.
- **Risk calculation:** Guidance on implementing and understanding the Probability of Failure (PoF), Consequence of Failure (CoF), and asset risk-prioritization logic.
- **Debugging:** Assistance in identifying and resolving issues involving API communication, maintenance-record creation, database updates and application behaviour.
- **Documentation:** Assistance in preparing the README, research note and this AI usage disclosure.
- **Deployment:** Guidance on GitHub repository setup, Render backend deployment, Vercel frontend deployment, environment variables, CORS configuration and deployment troubleshooting.

## 2. Work Reviewed and Decisions Made

AI-generated suggestions and code were reviewed and adapted during development. The application was run locally and its main screens and workflows were manually exercised.

The following implementation decisions were reviewed:

- React + Vite was used to build the frontend.
- Node.js + Express was used to provide backend APIs.
- SQLite was selected for storing asset and maintenance records.
- Risk calculation was kept in a separate backend service rather than being calculated only in the browser.
- The application uses a PoF × CoF approach to prioritize assets based on their risk scores.

A simpler prototype could have used hard-coded in-memory records or performed risk calculations entirely in the frontend. SQLite and a separate backend risk engine were used to provide centralized data handling and consistent risk calculations across the application.

## 3. Verification Performed

The application was manually checked locally and after deployment.

The following workflows were exercised:

- Dashboard loads and displays asset information.
- Asset inventory retrieves data from the backend.
- Asset creation and inventory listing.
- Priority Planner displays risk-based prioritization.
- Asset details and maintenance history.
- Maintenance records can be added and viewed.
- A newly added maintenance record remains visible after refreshing the deployed application.
- CSV export downloads successfully.
- Application pages continue to work after refreshing.

The frontend is deployed on Vercel and the backend is deployed on Render.

**Live Application:** https://grid-asset.vercel.app

**GitHub Repository:** https://github.com/deshdeepak30-dev/GridAsset

## 4. Limitations

The application uses synthetic sample data and illustrative risk weights and thresholds. The risk index is a prototype prioritization aid, not a statistically calibrated probability of failure or a substitute for qualified utility-engineering judgement.

The application uses SQLite for data persistence. The current Render free-service filesystem may be ephemeral, so database changes may not survive service restarts or redeployments.

The verification described above was performed manually. It does not represent a comprehensive automated test suite, production security review, load test or independent engineering validation.

## 5. Developer Responsibility

AI was used as a supporting tool for development and problem-solving. The developer reviewed and adapted its suggestions and is responsible for understanding and explaining the submitted implementation, including the application architecture, database structure, API routes, risk formula, assumptions, design decisions and limitations.
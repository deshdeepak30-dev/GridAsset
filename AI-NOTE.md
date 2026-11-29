# AI Usage Note

## AI tools used
ChatGPT was used as an assistance tool during development.

## Areas where AI assistance was used
- Guidance for scaffolding the React frontend and Node.js/Express backend.
- Assistance with SQLite database setup and API implementation.
- Guidance on the asset risk-prioritisation logic and its explanation.
- Assistance with debugging and improving the maintenance-record workflow.
- Help preparing and reviewing project documentation.

## Human review and manual verification
I reviewed and edited the project during development. I ran the frontend and backend locally and manually exercised the dashboard, added a maintenance record, refreshed the application to check that the record persisted, and exported maintenance data to CSV. The maintenance API was also updated to save the record in a database transaction and update the asset's next maintenance date when a next due date is supplied.

## Limitations
The risk scores and sample asset data are illustrative and are not certified engineering assessments. The application was manually exercised, but this does not imply comprehensive automated testing, security review, or production validation.

AI assistance supported development; the final project was reviewed and tested locally by me.

## Deployment and Verification

The application is deployed with the frontend hosted on Vercel
and the backend hosted on Render.

Live application: https://grid-asset.vercel.app

The deployed application was manually verified for the following:

- Dashboard loads and displays asset information.
- Asset inventory loads data from the backend.
- Priority Planner opens correctly.
- Maintenance records can be added and viewed.
- A newly added maintenance record remains visible after refreshing.
- CSV export downloads successfully.
- Application pages continue to work after refreshing.

These checks were performed manually. They do not constitute
comprehensive automated testing or validation of the risk model.

The application uses SQLite for data persistence. The current
Render free-service filesystem may be ephemeral, so database
changes may not survive service restarts or redeployments.

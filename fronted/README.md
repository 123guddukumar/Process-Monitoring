Process Monitoring Frontend
This is the frontend for the Process Monitoring Agent system, built with React, Vite, and Tailwind CSS. The homepage features a sidebar with the hostname and options for "Our System Info" and "Task Manager," displaying data on the same page without redirects. Data loads automatically on page load.
Prerequisites

Node.js (v16 or higher)
npm or yarn
Django backend running at http://localhost:8000
Agent running to send data

Setup Instructions

Navigate to the frontend directory:
cd frontend


Install dependencies:
npm install


Start the development server:
npm run dev

The app will be available at http://localhost:5173.

Build for production:
npm run build

The output will be in the dist folder.

Preview the production build:
npm run preview



Notes

Ensure the Django backend is running at http://localhost:8000 and the agent has sent data.
Update vite.config.js if the backend is hosted elsewhere.
Features include dark mode, real-time updates (WebSockets), search, sorting, and historical data charts.
The sidebar shows the hostname and toggles between welcome message, system info, and task manager views.

# Personal Finance Dashboard (FinanceFlow)

A comprehensive full-stack MERN application for managing personal finances. Track transactions, monitor budgets, and generate detailed financial reports with ease. Designed with a sleek, responsive React frontend and an Express-powered scalable backend.

## 🚀 Key Features
- **Dashboard Summary:** Get an immediate overview of your income, expenses, and savings via visual cards and modern charts.
- **Transactions Management:** Easily log, update, track, or remove daily incomes and expenses. 
- **Intelligent Budgets:** Set strict category-based limits (e.g., Groceries, Rent, Entertainment). The application automatically calculates percentages, flags overspending, and tracks your remaining monthly limits via progress tracking.
- **Insights & Reports:** Advanced Recharts-driven graphics comparing historical data month-to-month and plotting category breakdowns. Includes the capability to export your financial reports directly to PDF.
- **Standalone Frontend Mocking:** The codebase currently leverages a brilliantly crafted `localStorage`-based mock API module—allowing the entire dashboard, models, and analytics to be tested or deployed without a database connection!

## 🛠️ Technology Stack
**Frontend (`client/`):**
- React 18 & Vite (Lightning fast component architecture)
- React Router DOM (Dynamic SPA Routing)
- Axios (Ready for backend HTTP Requests)
- Recharts (Data Visualization)
- React Icons & jsPDF (Assets & Direct PDF generation)

**Backend (`server/`):**
- Node.js & Express.js (RESTful API foundation)
- MongoDB & Mongoose (NoSQL Database Document Models)
- JWT & bcryptjs (Secure User Authentication)
- dotenv & cors (Environment variables and Cross-Origin Resource Sharing)

## 📦 Standard Local Implementation

1. **Clone or Download the Project**
   ```bash
   git clone <your-repo-link>
   cd personal-finance-dashboard
   ```

2. **Frontend Fast-Track Mode**
   Because the application currently caches mock data securely in the browser, you don't even need the backend to see the dashboard immediately! 
   ```bash
   cd client
   npm install
   npm run dev
   ```
   *Simply navigate to `localhost:3000` (or whatever specific port Vite provides) in your browser!*

3. **Backend Database Implementation (When Ready)**
   Ensure your `.env` variables (MongoDB URI, JWT secret, Ports, etc) are configured in the project root.
   ```bash
   cd server
   npm install
   npm run dev
   ```
   *The backend instance naturally runs on `localhost:5000` offering your `/api/*` endpoints.*

## 🌍 Instant Vercel Deployment
This application is fully optimized to deploy natively to Vercel! To directly deploy the live interface:
1. Open your terminal natively.
2. Install the Vercel toolchain: `npm install -g vercel`.
3. Target the user interface: `cd client`
4. Deploy the application: `vercel`
5. Accept all default answers during the terminal wizard. Your comprehensive dashboard is officially live on the internet! 

*(For advanced architectures: Root-level deployments utilizing the Vercel Serverless Architecture are already provisionally configured within `server.js` via the `module.exports = app;` implementation).*

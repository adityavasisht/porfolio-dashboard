# Dynamic Portfolio Dashboard

## 🚀 Setup and Usage Instructions
1. Ensure Node.js is installed on your machine.
2. Clone or download this repository.
3. Open your terminal in the project directory and run `npm install` to install dependencies.
4. Run `npm run dev` to start the development server.
5. Open `http://localhost:3000` in your browser. The dashboard will automatically update every 15 seconds.

## 📝 Technical Document: Challenges & Solutions

### 1. API Limitations & Scraping Strategy
**Challenge:** Neither Yahoo Finance nor Google Finance provide official, free public APIs for live data. Direct frontend fetching causes CORS errors, and aggressive scraping leads to IP bans.
**Solution:** I utilized Next.js API Routes (`/api/portfolio`) to act as a secure backend proxy. In a production environment, this route would utilize a reliable unofficial library like `yahoo-finance2` for CMP data, and `cheerio` to parse Google Finance HTML for P/E ratios. To ensure the application runs reliably out-of-the-box for this case study, the API currently mocks real-time data fluctuations. 

### 2. Rate Limiting & Performance Optimization
**Challenge:** Fetching data for multiple stocks every 15 seconds can quickly trigger rate limits from financial data providers.
**Solution:** The backend acts as a centralized fetcher. Instead of the frontend requesting data for 10 individual stocks, the frontend makes *one* call to our backend. The backend can then fetch the data in batch or cache the responses for a few seconds using standard Next.js caching methods, drastically reducing external API calls.

### 3. Asynchronous Operations & State Management
**Challenge:** Processing data, calculating formulas (Gain/Loss, Portfolio Weight), and grouping by sector must happen efficiently without blocking the UI.
**Solution:** The native `fetch` API is wrapped in a `try/catch` block handling asynchronous calls cleanly. I used standard array methods (`.reduce()`, `.map()`) to dynamically group the fetched data by sector and calculate real-time portfolio weights purely based on the current state, ensuring UI synchronization.

### 4. Real-Time Updates
**Challenge:** Keeping the UI fresh without requiring user interaction.
**Solution:** Implemented React's `useEffect` hook combined with `setInterval` to ping the internal API route every 15 seconds. A cleanup function (`clearInterval`) is included to prevent memory leaks if the component unmounts.
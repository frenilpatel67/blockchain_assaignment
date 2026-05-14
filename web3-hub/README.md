# Web3 Hub

A comprehensive, 4-page educational website built to demystify Web3 concepts, demonstrate Layer 2 scaling (Arbitrum), display live cryptocurrency prices, and provide an interactive block mining simulator.

## Features & Pages

This project consists of 4 cohesive pages, connected by a shared, responsive navigation bar, and styled with a modern, glassmorphic "light blue and white" premium theme.

1. **Home / Landing (`index.html`)**
   - **Theme**: Arbitrum & Layer 2 Overview.
   - **Features**: An engaging hero section explaining why Ethereum needs Layer 2 scaling, along with the key benefits of Arbitrum (speed, low cost, security).

2. **Concepts (`concepts.html`)**
   - **Features**: Visual, side-by-side comparison cards explaining core Web3 fundamentals: Web2 vs Web3, Bitcoin vs Ethereum, Public vs Private Keys, and Blockchain vs Traditional Databases.

3. **Live Prices (`prices.html`)**
   - **Features**: A real-time dashboard fetching live pricing data for Ethereum (ETH), Bitcoin (BTC), and Arbitrum (ARB) directly from the CoinGecko API. Includes 24h percentage changes and trend indicators.

4. **Block Simulator (`simulator.html`)**
   - **Features**: An interactive, JavaScript-powered blockchain simulator using the Web Crypto API (SHA-256). Allows users to "mine" blocks by finding a valid nonce. Changing data in Block 1 instantly invalidates Block 2, demonstrating immutability.

## Technologies Used

- **HTML5**: Semantic and accessible page structure.
- **CSS3 (Vanilla)**: Custom properties (variables), Flexbox/Grid layouts, Glassmorphism effects, and CSS animations. No external frameworks like Tailwind or Bootstrap were used.
- **JavaScript (Vanilla)**: DOM manipulation, asynchronous API fetching (`fetch`), and cryptographic hashing (`crypto.subtle.digest`).

## How to Install and Run Locally

Since this project uses entirely Vanilla Web Technologies (HTML/CSS/JS) and does not rely on any node modules or build steps, running it is incredibly simple:

1. Clone or download this repository to your local machine.
2. Navigate into the project folder (`web3-hub`).
3. Open `index.html` in your preferred modern web browser (Chrome, Firefox, Safari, Edge).
   - *Note: Double-clicking the file is sufficient. No local development server is strictly required, though you can use one (like VS Code Live Server) if you prefer.*
4. Use the navigation bar to explore all four pages.

## Known Issues / Future Improvements

- **Simulator Difficulty**: Currently, the simulator looks for a hash starting with `"00"`. In a real blockchain, the difficulty is much higher. Increasing the required leading zeros in the code would make mining take significantly longer.
- **Price API Rate Limits**: The CoinGecko public API is free but has rate limits. Clicking the "Refresh" button too rapidly may result in temporary HTTP 429 errors.
- **Mobile Navigation**: The mobile menu works perfectly, but adding a tap-outside-to-close listener would improve UX.

# India AQI × Cigarette Calculator 🚬

A minimal, aesthetic, neon-themed web application that shows real-time Air Quality Index (AQI) of Indian states and calculates the cigarette equivalent you're breathing.

![Neon Themed AQI Calculator](https://img.shields.io/badge/theme-neon%20cyberpunk-ff00c8?style=for-the-badge)
![Static Site](https://img.shields.io/badge/hosting-GitHub%20Pages-00f6ff?style=for-the-badge)
![Vanilla JS](https://img.shields.io/badge/js-vanilla-7b2cff?style=for-the-badge)

## ⚠️ IMPORTANT: API Key Required for Real Data

The app requires a **free API key** to display real AQI data. Without it, you'll see sample/demo data.

### Get Your Free API Key (2 minutes)

1. Visit **[aqicn.org/data-platform/token/](https://aqicn.org/data-platform/token/)**
2. Enter your email address
3. Check your email and click the confirmation link
4. Copy the API token you receive
5. Open `app.js` and replace line 21:
   ```javascript
   const WAQI_TOKEN = 'YOUR_API_TOKEN_HERE';
   ```

That's it! Refresh the page and you'll see real AQI data.

---

## ✨ Features

- **Real-time AQI Data**: Fetches live air quality data from WAQI (AQICN) API
- **Multi-Source Aggregation**: Uses multiple data sources when available for accuracy
- **Interactive India Map**: Hover over any state to see its current AQI
- **Cigarette Equivalent**: Instantly see how many cigarettes/day you're effectively breathing
- **Neon Cyberpunk UI**: Stunning glassmorphism tooltip with animated glow effects
- **Smart Caching**: 5-minute cache to minimize API calls
- **Fully Static**: Runs entirely in the browser, deployable on GitHub Pages

## 📡 Data Sources

The app supports multiple AQI data sources:

1. **WAQI (World Air Quality Index)** - Primary source via aqicn.org
2. **OpenWeatherMap** - Optional secondary source for cross-verification

When multiple sources return data, the app averages them for more accurate readings.

## 🎨 Theme

- Dark background (#05010a)
- Neon Cyan (#00f6ff)
- Neon Pink (#ff00c8) 
- Neon Purple (#7b2cff)
- Glassmorphism effects with backdrop blur

## 📊 The Formula

The cigarette equivalent is calculated using:

```
Cigarettes per day = AQI / 22
```

This is based on research suggesting that exposure to an AQI of 22 is roughly equivalent to smoking one cigarette per day.

## 🚀 Quick Start

### Step 1: Get API Key
1. Go to [aqicn.org/data-platform/token/](https://aqicn.org/data-platform/token/)
2. Enter your email
3. Click the link in your email to get your token

### Step 2: Configure
Open `app.js` and update line 21:
```javascript
const WAQI_TOKEN = 'your-token-here';
```

### Step 3: Run
Open `index.html` in your browser, or use a local server:
```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx serve .
```

## 📦 Project Structure

```
/india-aqi-calc
├── index.html      # Main HTML structure
├── style.css       # Neon cyberpunk theme styles
├── app.js          # Application logic & multi-source API integration
└── README.md       # This file
```

## 🔑 API Configuration

### Required: WAQI Token (Free)
1. Visit [aqicn.org/data-platform/token/](https://aqicn.org/data-platform/token/)
2. Sign up with your email
3. Get your free API token
4. Add to `app.js` line 21

### Optional: OpenWeatherMap Key (Free)
For additional data cross-verification:
1. Visit [openweathermap.org/api](https://openweathermap.org/api)
2. Create a free account
3. Get your API key
4. Add to `app.js` line 24

## 🌐 Deploy to GitHub Pages

### Step 1: Configure API Key
Make sure you've added your API token to `app.js` first!

### Step 2: Create Repository
1. Go to [github.com/new](https://github.com/new)
2. Name your repository (e.g., `india-aqi-calc`)
3. Set it to **Public**
4. Click **Create repository**

### Step 3: Push Your Code
```bash
cd india-aqi-calc
git init
git add .
git commit -m "India AQI Calculator"
git remote add origin https://github.com/YOUR_USERNAME/india-aqi-calc.git
git push -u origin main
```

### Step 4: Enable GitHub Pages
1. Go to your repository → **Settings** → **Pages**
2. Under **Source**, select **main** branch
3. Click **Save**
4. Wait 1-2 minutes
5. Your site is live at: `https://YOUR_USERNAME.github.io/india-aqi-calc/`

## 🗺️ State Coverage

The app maps each Indian state to multiple cities for better data coverage:

| State | Cities Tried (in order) |
|-------|-------------------------|
| Delhi | delhi, new delhi |
| Maharashtra | mumbai, pune, nagpur, nashik, thane |
| Karnataka | bengaluru, bangalore, mysore, hubli, mangalore |
| Tamil Nadu | chennai, coimbatore, madurai |
| Gujarat | ahmedabad, surat, vadodara, rajkot |
| ... | *See `app.js` for full list* |

## ⚡ Performance

- **Multi-fallback**: Tries multiple cities per state for better data coverage
- **Geo-coordinates backup**: Falls back to lat/lng when city names fail
- **Caching**: Results cached for 5 minutes
- **Smooth animations**: All transitions under 100ms

## 🛠️ Tech Stack

- **HTML5** - Semantic structure
- **CSS3** - Neon theme with animations
- **Vanilla JavaScript** - No frameworks
- **D3.js v7** - Map rendering and interactions
- **WAQI API** - Real-time AQI data

## 📱 Responsive

Works on all devices:
- 💻 Desktop browsers
- 📱 Mobile devices
- 📟 Tablets

## 🤝 Contributing

Contributions welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## 📄 License

MIT License - Free for personal or commercial use.

## 🙏 Credits

- Map data: [geohacker/india](https://github.com/geohacker/india)
- AQI data: [WAQI/AQICN](https://aqicn.org)
- Fonts: [Google Fonts](https://fonts.google.com) (Orbitron, Rajdhani)

---

**Made with 💜 for cleaner air awareness**

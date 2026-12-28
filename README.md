# India AQI Map

**Explore station readings by state in India.** The map combines available CPCB and World Air Quality Index data.

**[Open the map](https://bhavishyasingla1.github.io/india-aqi-intelligence-map/)**

![Map of India with the side panel open](docs/screenshots/map.jpg)

## How to use

1. Open the map and click a state.
2. The first time, the page asks for a free data token. [Get one here](https://aqicn.org/data-platform/token/), it takes about two minutes.
3. Paste it and save. The token stays in your own browser. It is never sent to me or saved in this repo.
4. Click any state to see its AQI and the cigarette number.

You can also add a [data.gov.in](https://www.data.gov.in/) key to include government station readings.

## How the numbers work

- **AQI:** readings from all stations found in the state are averaged. Sources with more stations count more.
- **Display formula** — The map divides the AQI number by 22. That calculation uses an index value directly. It does not measure PM2.5 concentration or personal exposure. The separate [calculator](https://github.com/bhavishyasingla1/AQI-to-Cigarette-calculator) first estimates a PM2.5 concentration from a US PM2.5 AQI input.
- Results are kept for 5 minutes, so the page does not ask for the same data again and again.

## Why two sources can give different results

Suppose one source returns three stations averaging 80 and another returns one station at 120. Weighting by station count gives `(3 × 80 + 1 × 120) / 4 = 90`. Giving each source equal weight would give 100. The map uses the first approach.

Check which sources returned readings and allow the five-minute cache to expire before comparing a refresh. This is a summary of available stations. Conditions near an individual station can differ.

## Run it on your computer

```bash
git clone https://github.com/bhavishyasingla1/india-aqi-intelligence-map.git
cd india-aqi-intelligence-map
python3 -m http.server 8000
```

Open `http://localhost:8000`.

| File | Job |
|---|---|
| `app.js` | Draws the map with D3, fetches the readings, runs the side panel |
| `data/india-states.json` | State shapes, made smaller (0.4 MB instead of 23 MB) so the map opens fast |
| `style.css` | Design |
| `index.html` | The page |

Want the whole world? See [AQIMap](https://github.com/bhavishyasingla1/aqimap).

## Thanks

State shapes from [geohacker/india](https://github.com/geohacker/india) (MIT), based on GADM. Air data from [WAQI](https://waqi.info/) and [CPCB](https://www.data.gov.in/).

## License

[MIT](LICENSE)

---

Made by [Bhavishya Singla](https://bhavishyasingla.com). I build things with AI and show you how. [GitHub](https://github.com/bhavishyasingla1) · [LinkedIn](https://www.linkedin.com/in/bhavishyasingla1/)

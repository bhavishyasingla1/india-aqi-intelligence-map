/**
 * India AQI × Cigarette Calculator
 * Real-time AQI data visualization with cigarette equivalent
 * 
 * Features:
 * - Interactive India map with hover effects
 * - Real-time AQI data from MULTIPLE SOURCES (averaged for accuracy)
 * - Cigarette equivalent calculation (1 cig ≈ 22 AQI)
 * - 5-minute cache for API results
 * 
 * Data Sources:
 * 1. WAQI (World Air Quality Index) - aqicn.org
 * 2. OpenWeatherMap Air Pollution API
 */

// =========================================
// Configuration - API Keys
// =========================================

// No keys are stored in this repo. Each visitor adds their own free token on the page
// and it stays in their browser (localStorage).
const WAQI_TOKEN = localStorage.getItem('waqi_token') || '';

// Optional: data.gov.in key for government (CPCB) readings
const CPCB_API_KEY = localStorage.getItem('cpcb_key') || '';
const CPCB_BASE_URL = 'https://api.data.gov.in/resource/3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69';

// Cache duration in milliseconds (5 minutes)
const CACHE_DURATION = 5 * 60 * 1000;

// =========================================
// Cache Implementation
// =========================================

const aqiCache = new Map();

/**
 * Get cached AQI data for a state
 * Returns null if cache is expired or doesn't exist
 */
function getCachedAQI(stateName) {
    const cached = aqiCache.get(stateName);
    if (!cached) return null;

    const now = Date.now();
    if (now - cached.timestamp > CACHE_DURATION) {
        aqiCache.delete(stateName);
        return null;
    }

    return cached.data;
}

/**
 * Store AQI data in cache with timestamp
 */
function setCachedAQI(stateName, data) {
    aqiCache.set(stateName, {
        data: data,
        timestamp: Date.now()
    });
}

// =========================================
// State Data with Coordinates
// =========================================

const STATE_DATA = {
    'Andaman and Nicobar': { cities: ['port blair', 'andaman', 'nicobar'] },
    'Andhra Pradesh': { cities: ['visakhapatnam', 'vijayawada', 'tirupati', 'guntur', 'nellore', 'kakinada', 'rajahmundry'] },
    'Arunachal Pradesh': { cities: ['itanagar', 'naharlagun', 'pasighat', 'tawang', 'ziro', 'bomdila'] },
    'Assam': { cities: ['guwahati', 'silchar', 'dibrugarh', 'jorhat', 'nagaon', 'tinsukia'] },
    'Bihar': { cities: ['patna', 'gaya', 'muzaffarpur', 'bhagalpur', 'darbhanga', 'purnia'] },
    'Chandigarh': { cities: ['chandigarh'] },
    'Chhattisgarh': { cities: ['raipur', 'bilaspur', 'durg', 'bhilai', 'korba'] },
    'Dadra and Nagar Haveli': { cities: ['silvassa', 'dadra', 'naroli', 'amli'] },
    'Daman and Diu': { cities: ['daman', 'diu'] },
    'Delhi': { cities: ['delhi', 'new delhi', 'anand vihar', 'mandir marg', 'rk puram', 'punjabi bagh'] },
    'Goa': { cities: ['panaji', 'margao', 'vasco da gama', 'mapusa', 'ponda', 'bicholim'] },
    'Gujarat': { cities: ['ahmedabad', 'surat', 'vadodara', 'rajkot', 'gandhinagar', 'bhavnagar'] },
    'Haryana': { cities: ['gurugram', 'faridabad', 'hisar', 'rohtak', 'panipat', 'ambala', 'karnal'] },
    'Himachal Pradesh': { cities: ['shimla', 'dharamshala', 'manali', 'solan', 'mandi'] },
    'Jammu and Kashmir': { cities: ['srinagar', 'jammu', 'anantnag', 'baramulla', 'udhampur', 'kathua', 'sopore'] },
    'Jharkhand': { cities: ['ranchi', 'jamshedpur', 'dhanbad', 'bokaro', 'hazaribagh', 'deoghar', 'giridih', 'dumka'] },
    'Karnataka': { cities: ['bengaluru', 'mysore', 'hubli', 'mangalore', 'belgaum'] },
    'Kerala': { cities: ['thiruvananthapuram', 'kochi', 'kozhikode', 'thrissur', 'kollam'] },
    'Ladakh': { cities: ['leh', 'kargil', 'nubra', 'zanskar'] },
    'Lakshadweep': { cities: ['kavaratti', 'agatti', 'minicoy', 'andrott'] },
    'Madhya Pradesh': { cities: ['bhopal', 'indore', 'jabalpur', 'gwalior', 'ujjain'] },
    'Maharashtra': { cities: ['mumbai', 'pune', 'nagpur', 'nashik', 'thane', 'aurangabad'] },
    'Manipur': { cities: ['imphal', 'thoubal', 'ukhrul', 'churachandpur', 'bishnupur', 'kakching', 'senapati'] },
    'Meghalaya': { cities: ['shillong', 'tura', 'jowai', 'nongstoin', 'byrnihat'] },
    'Mizoram': { cities: ['aizawl', 'lunglei', 'champhai', 'serchhip', 'kolasib'] },
    'Nagaland': { cities: ['kohima', 'dimapur', 'mokokchung', 'tuensang', 'wokha', 'zunheboto'] },
    'Odisha': { cities: ['bhubaneswar', 'cuttack', 'rourkela', 'puri', 'dhenkanal', 'berhampur', 'sambalpur', 'balasore', 'angul', 'jharsuguda'] },
    'Puducherry': { cities: ['puducherry', 'karaikal', 'mahe', 'yanam'] },
    'Punjab': { cities: ['ludhiana', 'amritsar', 'jalandhar', 'patiala', 'bathinda', 'barnala'] },
    'Rajasthan': { cities: ['jaipur', 'jodhpur', 'udaipur', 'kota', 'ajmer', 'bikaner'] },
    'Sikkim': { cities: ['gangtok', 'namchi', 'mangan', 'gyalshing', 'rangpo'] },
    'Tamil Nadu': { cities: ['chennai', 'coimbatore', 'madurai', 'tiruchirappalli', 'salem', 'tirunelveli', 'ariyalur'] },
    'Telangana': { cities: ['hyderabad', 'warangal', 'nizamabad', 'karimnagar', 'khammam'] },
    'Tripura': { cities: ['agartala', 'tripura', 'udaipur', 'dharmanagar', 'kailashahar', 'ambassa', 'belonia'] },
    'Uttar Pradesh': { cities: ['lucknow', 'kanpur', 'agra', 'varanasi', 'prayagraj', 'ghaziabad', 'noida', 'jaunpur', 'bahraich'] },
    'Uttarakhand': { cities: ['dehradun', 'haridwar', 'rishikesh', 'roorkee', 'haldwani'] },
    'West Bengal': { cities: ['kolkata', 'howrah', 'durgapur', 'siliguri', 'asansol'] }
};
// =========================================
// City-to-State Mapping for Station Validation
// =========================================

/**
 * Comprehensive mapping of major Indian cities to their states
 * Used to validate that stations belong to the correct state
 */
const CITY_TO_STATE = {
    // Andaman and Nicobar
    'port blair': 'Andaman and Nicobar', 'andaman': 'Andaman and Nicobar',

    // Andhra Pradesh
    'visakhapatnam': 'Andhra Pradesh', 'vijayawada': 'Andhra Pradesh', 'tirupati': 'Andhra Pradesh',
    'guntur': 'Andhra Pradesh', 'nellore': 'Andhra Pradesh', 'kakinada': 'Andhra Pradesh',
    'rajahmundry': 'Andhra Pradesh', 'kadapa': 'Andhra Pradesh', 'anantapur': 'Andhra Pradesh',
    'chitoor': 'Andhra Pradesh', 'eluru': 'Andhra Pradesh', 'kurnool': 'Andhra Pradesh',
    'ongole': 'Andhra Pradesh', 'srikakulam': 'Andhra Pradesh', 'vizianagaram': 'Andhra Pradesh',

    // Arunachal Pradesh
    'itanagar': 'Arunachal Pradesh', 'naharlagun': 'Arunachal Pradesh',

    // Assam
    'guwahati': 'Assam', 'silchar': 'Assam', 'dibrugarh': 'Assam', 'jorhat': 'Assam',
    'nagaon': 'Assam', 'tinsukia': 'Assam', 'nalbari': 'Assam', 'sibsagar': 'Assam',
    'kamrup': 'Assam',

    // Bihar
    'patna': 'Bihar', 'gaya': 'Bihar', 'muzaffarpur': 'Bihar', 'bhagalpur': 'Bihar',
    'darbhanga': 'Bihar', 'purnia': 'Bihar', 'arrah': 'Bihar', 'saharsa': 'Bihar',
    'begusarai': 'Bihar', 'bihar sharif': 'Bihar', 'buxar': 'Bihar', 'chhapra': 'Bihar',
    'katihar': 'Bihar', 'rajgir': 'Bihar', 'sasaram': 'Bihar', 'siwan': 'Bihar',
    'hajipur': 'Bihar', 'ara': 'Bihar', 'motihari': 'Bihar', 'munger': 'Bihar',
    'chapra': 'Bihar',

    // Chandigarh
    'chandigarh': 'Chandigarh',

    // Chhattisgarh
    'raipur': 'Chhattisgarh', 'bilaspur': 'Chhattisgarh', 'durg': 'Chhattisgarh',
    'bhilai': 'Chhattisgarh', 'korba': 'Chhattisgarh', 'raigarh': 'Chhattisgarh',

    // Dadra and Nagar Haveli
    'silvassa': 'Dadra and Nagar Haveli', 'dadra': 'Dadra and Nagar Haveli',

    // Daman and Diu
    'daman': 'Daman and Diu', 'diu': 'Daman and Diu',

    // Delhi
    'delhi': 'Delhi', 'new delhi': 'Delhi', 'old delhi': 'Delhi',
    'dwarka': 'Delhi', 'rohini': 'Delhi', 'shahdara': 'Delhi',
    'anand vihar': 'Delhi', 'aya nagar': 'Delhi', 'najafgarh': 'Delhi',
    'connaught place': 'Delhi', 'chandni chowk': 'Delhi',
    'okhla': 'Delhi', 'mayur vihar': 'Delhi', 'vivek vihar': 'Delhi',
    'punjabi bagh': 'Delhi', 'r k puram': 'Delhi', 'patparganj': 'Delhi',
    'wazirpur': 'Delhi', 'sonia vihar': 'Delhi', 'ashok vihar': 'Delhi',
    'ito': 'Delhi', 'bawana': 'Delhi', 'burari': 'Delhi',
    'lodhi road': 'Delhi', 'mandir marg': 'Delhi', 'mundka': 'Delhi',
    'narela': 'Delhi', 'nehru nagar': 'Delhi', 'pusa': 'Delhi',
    'shadipur': 'Delhi',

    // Goa
    'goa': 'Goa', 'panaji': 'Goa', 'margao': 'Goa', 'vasco da gama': 'Goa',

    // Gujarat
    'ahmedabad': 'Gujarat', 'surat': 'Gujarat', 'vadodara': 'Gujarat',
    'rajkot': 'Gujarat', 'gandhinagar': 'Gujarat', 'bhavnagar': 'Gujarat',
    'jamnagar': 'Gujarat', 'junagadh': 'Gujarat', 'nadiad': 'Gujarat',
    'vapi': 'Gujarat', 'ankleshwar': 'Gujarat', 'kalol': 'Gujarat',
    'navsari': 'Gujarat', 'morbi': 'Gujarat', 'veraval': 'Gujarat',
    'mehsana': 'Gujarat', 'porbandar': 'Gujarat', 'bharuch': 'Gujarat',

    // Haryana
    'gurugram': 'Haryana', 'faridabad': 'Haryana', 'hisar': 'Haryana',
    'rohtak': 'Haryana', 'panipat': 'Haryana', 'ambala': 'Haryana',
    'kurukshetra': 'Haryana', 'karnal': 'Haryana', 'sonipat': 'Haryana',
    'gurgaon': 'Haryana', 'panchkula': 'Haryana', 'kaithal': 'Haryana',
    'jind': 'Haryana', 'charkhi dadri': 'Haryana', 'bhiwani': 'Haryana',
    'dharuhera': 'Haryana', 'fatehabad': 'Haryana', 'yamuna nagar': 'Haryana',
    'sirsa': 'Haryana', 'rewari': 'Haryana', 'bahadurgarh': 'Haryana',
    'palwal': 'Haryana', 'jhajjar': 'Haryana',

    // Himachal Pradesh
    'shimla': 'Himachal Pradesh', 'dharamshala': 'Himachal Pradesh',
    'manali': 'Himachal Pradesh', 'solan': 'Himachal Pradesh', 'mandi': 'Himachal Pradesh',
    'baddi': 'Himachal Pradesh', 'kala amb': 'Himachal Pradesh', 'nalagarh': 'Himachal Pradesh',
    'paonta sahib': 'Himachal Pradesh', 'parwanoo': 'Himachal Pradesh', 'damtal': 'Himachal Pradesh',
    'sunder nagar': 'Himachal Pradesh',

    // Jammu and Kashmir
    'srinagar': 'Jammu and Kashmir', 'jammu': 'Jammu and Kashmir',
    'anantnag': 'Jammu and Kashmir', 'baramulla': 'Jammu and Kashmir',
    'udhampur': 'Jammu and Kashmir',

    // Jharkhand
    'ranchi': 'Jharkhand', 'jamshedpur': 'Jharkhand', 'dhanbad': 'Jharkhand',
    'bokaro': 'Jharkhand', 'hazaribagh': 'Jharkhand', 'deoghar': 'Jharkhand',
    'giridih': 'Jharkhand',

    // Karnataka
    'bengaluru': 'Karnataka', 'bangalore': 'Karnataka', 'mysore': 'Karnataka',
    'hubli': 'Karnataka', 'mangalore': 'Karnataka', 'belgaum': 'Karnataka',
    'mysuru': 'Karnataka', 'davangere': 'Karnataka', 'bellary': 'Karnataka',
    'kalaburagi': 'Karnataka', 'gadag': 'Karnataka', 'udupi': 'Karnataka',
    'madikeri': 'Karnataka', 'hassan': 'Karnataka', 'koppal': 'Karnataka',
    'raichur': 'Karnataka', 'haveri': 'Karnataka', 'chikkaballapur': 'Karnataka',
    'belagavi': 'Karnataka', 'hubballi': 'Karnataka', 'dharwad': 'Karnataka',
    'tumkur': 'Karnataka', 'bijapur': 'Karnataka', 'bagalkot': 'Karnataka',
    'shimoga': 'Karnataka', 'chitradurga': 'Karnataka', 'mandya': 'Karnataka',
    'gulbarga': 'Karnataka',

    // Kerala
    'thiruvananthapuram': 'Kerala', 'kochi': 'Kerala', 'kozhikode': 'Kerala',
    'thrissur': 'Kerala', 'kollam': 'Kerala', 'palakkad': 'Kerala',
    'trivandrum': 'Kerala', 'cochin': 'Kerala', 'calicut': 'Kerala',
    'alappuzha': 'Kerala', 'kannur': 'Kerala', 'kottayam': 'Kerala',
    'malappuram': 'Kerala', 'ernakulam': 'Kerala', 'pathanamthitta': 'Kerala',
    'wayanad': 'Kerala', 'idukki': 'Kerala',

    // Ladakh
    'leh': 'Ladakh', 'kargil': 'Ladakh',

    // Lakshadweep
    'kavaratti': 'Lakshadweep',

    // Madhya Pradesh
    'bhopal': 'Madhya Pradesh', 'indore': 'Madhya Pradesh', 'jabalpur': 'Madhya Pradesh',
    'gwalior': 'Madhya Pradesh', 'ujjain': 'Madhya Pradesh', 'sagar': 'Madhya Pradesh',
    'dewas': 'Madhya Pradesh', 'satna': 'Madhya Pradesh', 'katni': 'Madhya Pradesh',
    'ratlam': 'Madhya Pradesh', 'singrauli': 'Madhya Pradesh', 'neemuch': 'Madhya Pradesh',
    'pithampur': 'Madhya Pradesh',

    // Maharashtra
    'mumbai': 'Maharashtra', 'pune': 'Maharashtra', 'nagpur': 'Maharashtra',
    'nashik': 'Maharashtra', 'thane': 'Maharashtra', 'aurangabad': 'Maharashtra',
    'solapur': 'Maharashtra', 'navi mumbai': 'Maharashtra', 'kolhapur': 'Maharashtra',
    'amravati': 'Maharashtra', 'nanded': 'Maharashtra', 'akola': 'Maharashtra',
    'kalyan': 'Maharashtra', 'pimpri chinchwad': 'Maharashtra', 'chandrapur': 'Maharashtra',
    'jalgaon': 'Maharashtra', 'latur': 'Maharashtra', 'sangli': 'Maharashtra',
    'ulhasnagar': 'Maharashtra', 'vasai-virar': 'Maharashtra', 'badlapur': 'Maharashtra',
    'jalna': 'Maharashtra', 'bhiwandi': 'Maharashtra', 'mira bhayandar': 'Maharashtra',
    'mira-bhayandar': 'Maharashtra', 'panvel': 'Maharashtra',

    // Manipur
    'imphal': 'Manipur', 'thoubal': 'Manipur', 'ukhrul': 'Manipur',

    // Meghalaya
    'shillong': 'Meghalaya', 'byrnihat': 'Meghalaya',

    // Mizoram
    'aizawl': 'Mizoram',

    // Nagaland
    'kohima': 'Nagaland', 'dimapur': 'Nagaland',

    // Odisha/Orissa
    'bhubaneswar': 'Odisha', 'cuttack': 'Odisha', 'rourkela': 'Odisha',
    'puri': 'Odisha', 'berhampur': 'Odisha', 'sambalpur': 'Odisha',
    'talcher': 'Odisha', 'brajrajnagar': 'Odisha', 'kendujhar': 'Odisha',
    'angul': 'Odisha', 'balasore': 'Odisha', 'baleshwar': 'Odisha',
    'jharsuguda': 'Odisha', 'dhenkanal': 'Odisha',

    // Puducherry
    'puducherry': 'Puducherry', 'pondicherry': 'Puducherry',

    // Punjab
    'ludhiana': 'Punjab', 'amritsar': 'Punjab', 'jalandhar': 'Punjab',
    'patiala': 'Punjab', 'bathinda': 'Punjab', 'mohali': 'Punjab',
    'khanna': 'Punjab', 'gobindgarh': 'Punjab', 'naya nangal': 'Punjab',
    'rupnagar': 'Punjab', 'mandi gobindgarh': 'Punjab', 'hoshiarpur': 'Punjab',
    'sangrur': 'Punjab', 'faridkot': 'Punjab', 'malout': 'Punjab',
    'fazilka': 'Punjab', 'firozpur': 'Punjab', 'ropar': 'Punjab',
    'barnala': 'Punjab', 'dera bassi': 'Punjab',

    // Rajasthan
    'jaipur': 'Rajasthan', 'jodhpur': 'Rajasthan', 'udaipur': 'Rajasthan',
    'kota': 'Rajasthan', 'ajmer': 'Rajasthan', 'bikaner': 'Rajasthan',
    'alwar': 'Rajasthan', 'bharatpur': 'Rajasthan', 'sikar': 'Rajasthan',
    'churu': 'Rajasthan', 'chittorgarh': 'Rajasthan', 'pali': 'Rajasthan',
    'bhiwadi': 'Rajasthan', 'sriganganagar': 'Rajasthan', 'tonk': 'Rajasthan',
    'sri ganganagar': 'Rajasthan', 'bhilwara': 'Rajasthan', 'hanumangarh': 'Rajasthan',
    'jhunjhunu': 'Rajasthan',

    // Sikkim
    'gangtok': 'Sikkim', 'namchi': 'Sikkim', 'mangan': 'Sikkim',

    // Tamil Nadu
    'chennai': 'Tamil Nadu', 'coimbatore': 'Tamil Nadu', 'madurai': 'Tamil Nadu',
    'tiruchirappalli': 'Tamil Nadu', 'salem': 'Tamil Nadu', 'tirunelveli': 'Tamil Nadu',
    'vellore': 'Tamil Nadu', 'erode': 'Tamil Nadu', 'tirupur': 'Tamil Nadu',
    'dindigul': 'Tamil Nadu', 'gummidipoondi': 'Tamil Nadu', 'nagapattinam': 'Tamil Nadu',
    'ramanathapuram': 'Tamil Nadu', 'thoothukudi': 'Tamil Nadu', 'thanjavur': 'Tamil Nadu',
    'cuddalore': 'Tamil Nadu', 'ambattur': 'Tamil Nadu', 'avadi': 'Tamil Nadu',
    'karur': 'Tamil Nadu', 'hosur': 'Tamil Nadu', 'nagercoil': 'Tamil Nadu',
    'theni': 'Tamil Nadu', 'mayiladuthurai': 'Tamil Nadu', 'perambalur': 'Tamil Nadu',
    'pudukottai': 'Tamil Nadu', 'tiruvannamalai': 'Tamil Nadu', 'bodinayakanur': 'Tamil Nadu',
    'ariyalur': 'Tamil Nadu',

    // Telangana
    'hyderabad': 'Telangana', 'warangal': 'Telangana', 'nizamabad': 'Telangana',
    'karimnagar': 'Telangana', 'khammam': 'Telangana', 'nalgonda': 'Telangana',
    'patancheru': 'Telangana', 'sangareddy': 'Telangana', 'ramagundam': 'Telangana',

    // Tripura
    'agartala': 'Tripura',

    // Uttar Pradesh
    'lucknow': 'Uttar Pradesh', 'kanpur': 'Uttar Pradesh', 'agra': 'Uttar Pradesh',
    'varanasi': 'Uttar Pradesh', 'prayagraj': 'Uttar Pradesh', 'ghaziabad': 'Uttar Pradesh',
    'noida': 'Uttar Pradesh', 'meerut': 'Uttar Pradesh', 'allahabad': 'Uttar Pradesh',
    'bareilly': 'Uttar Pradesh', 'aligarh': 'Uttar Pradesh', 'moradabad': 'Uttar Pradesh',
    'greater noida': 'Uttar Pradesh', 'mathura': 'Uttar Pradesh', 'firozabad': 'Uttar Pradesh',
    'khurja': 'Uttar Pradesh', 'vrindavan': 'Uttar Pradesh', 'saharanpur': 'Uttar Pradesh',
    'gorakhpur': 'Uttar Pradesh', 'bulandshahr': 'Uttar Pradesh', 'hapur': 'Uttar Pradesh',
    'muzaffarnagar': 'Uttar Pradesh', 'etah': 'Uttar Pradesh', 'anpara': 'Uttar Pradesh',
    'baghpat': 'Uttar Pradesh', 'rae bareli': 'Uttar Pradesh', 'raebareli': 'Uttar Pradesh',
    'jhansi': 'Uttar Pradesh', 'shahjahanpur': 'Uttar Pradesh', 'rampur': 'Uttar Pradesh',
    'ayodhya': 'Uttar Pradesh', 'unnao': 'Uttar Pradesh', 'gonda': 'Uttar Pradesh',
    'indirapuram': 'Uttar Pradesh', 'loni': 'Uttar Pradesh', 'vasundhara': 'Uttar Pradesh',
    'sanjay nagar': 'Uttar Pradesh', 'jaunpur': 'Uttar Pradesh', 'bahraich': 'Uttar Pradesh',

    // Uttarakhand/Uttaranchal
    'dehradun': 'Uttarakhand', 'haridwar': 'Uttarakhand', 'rishikesh': 'Uttarakhand',
    'roorkee': 'Uttarakhand', 'haldwani': 'Uttarakhand', 'nainital': 'Uttarakhand',
    'kashipur': 'Uttarakhand', 'rudrapur': 'Uttarakhand',

    // West Bengal
    'kolkata': 'West Bengal', 'howrah': 'West Bengal', 'durgapur': 'West Bengal',
    'siliguri': 'West Bengal', 'asansol': 'West Bengal', 'calcutta': 'West Bengal',
    'haldia': 'West Bengal', 'barrackpore': 'West Bengal', 'raniganj': 'West Bengal',
    'uluberia': 'West Bengal', 'kharagpur': 'West Bengal', 'medinipur': 'West Bengal'
};

/**
 * Normalize state name to handle variations (Odisha/Orissa, Uttarakhand/Uttaranchal)
 */
function normalizeStateName(stateName) {
    const normalized = {
        'Orissa': 'Odisha',
        'Uttaranchal': 'Uttarakhand'
    };
    return normalized[stateName] || stateName;
}

/**
 * Extract city name from station URL or name
 * Examples:
 *   URL: "india/kurukshetra/sector-7" -> "kurukshetra"
 *   Name: "Sector-7, Kurukshetra, India" -> "kurukshetra"
 */
function extractCityFromStation(station) {
    const cities = [];

    // Try to extract from URL (most reliable)
    if (station.url) {
        const urlParts = station.url.split('/').filter(p => p);
        // Format: india/city/station or city/station
        if (urlParts.length >= 2) {
            const cityPart = urlParts[0] === 'india' ? urlParts[1] : urlParts[0];
            cities.push(cityPart.toLowerCase().trim());
        }
    }

    // Also extract from name (comma-separated: "Station, City, Country")
    if (station.name) {
        const nameParts = station.name.split(',').map(p => p.trim().toLowerCase());
        cities.push(...nameParts);
    }

    return cities;
}

/**
 * Validate if a station belongs to the target state
 */
function isStationInState(station, targetState) {
    const normalizedTarget = normalizeStateName(targetState).toLowerCase();

    // 1. Direct State Name Match (Robust Fallback)
    // If the state name (e.g., "Punjab") is in the station name or URL, accept it.
    const stationName = (station.name || '').toLowerCase();
    const stationUrl = (station.url || '').toLowerCase();

    if (stationName.includes(normalizedTarget) || stationUrl.includes(normalizedTarget)) {
        return true;
    }

    // 2. City Mapping Match (Precise)
    const extractedCities = extractCityFromStation(station);
    for (const city of extractedCities) {
        const stateForCity = CITY_TO_STATE[city];
        if (stateForCity) {
            const normalizedState = normalizeStateName(stateForCity).toLowerCase();
            if (normalizedState === normalizedTarget) {
                return true;
            }
        }
    }

    return false;
}

// =========================================
// API Functions (WAQI Only)
// =========================================

/**
 * Search for stations using WAQI search API
 * Filters for valid India stations in the target state
 */
async function fetchWAQISearchResults(keyword, targetState = null) {
    if (!WAQI_TOKEN) return [];
    try {
        const url = `https://api.waqi.info/search/?token=${WAQI_TOKEN}&keyword=${encodeURIComponent(keyword)}`;
        const response = await fetch(url);
        const result = await response.json();

        if (result.status === 'ok' && result.data && Array.isArray(result.data)) {
            // Filter to only include:
            // 1. Valid AQI readings
            // 2. Indian stations only
            // 3. Stations in target state
            return result.data.filter(station => {
                const aqi = parseInt(station.aqi);
                const isValidAQI = !isNaN(aqi) && aqi > 0;
                const isIndian = station.station?.country === 'IN';
                // If targetState is specified, validate the station is in that state
                const isCorrectState = !targetState || isStationInState(station.station, targetState);
                return isValidAQI && isIndian && isCorrectState;
            }).map(station => ({
                source: 'WAQI',
                aqi: parseInt(station.aqi),
                station: station.station?.name || 'Unknown Station',
                uid: station.uid
            }));
        }
    } catch (error) {
        console.log(`WAQI search failed for ${keyword}:`, error.message);
    }
    return [];
}

/**
 * Main function to fetch AQI for a state
 * DUAL-SOURCE: Fetches from both CPCB (Government) and WAQI, aggregates results
 */
async function fetchAQI(stateName) {
    // Check cache first
    const cached = getCachedAQI(stateName);
    if (cached) {
        console.log(`📦 Cache hit for ${stateName}: AQI ${cached.aqi}`);
        return cached;
    }

    const stateData = STATE_DATA[stateName];
    if (!stateData) {
        console.warn(`❌ No data mapping for state: ${stateName}`);
        return { error: true, message: 'State not mapped' };
    }

    console.log(`\n🔄 Fetching AQI for ${stateName} (Dual-Source: CPCB + WAQI)...`);

    // Fetch from both sources in parallel
    const [cpcbData, waqiData] = await Promise.all([
        fetchCPCBAQI(stateName),
        fetchWAQIAQI(stateName)
    ]);

    const sources = [];
    const sourceDetails = [];
    let totalAQI = 0;
    let totalWeight = 0;

    // Process CPCB data
    if (!cpcbData.error) {
        sources.push('CPCB');
        sourceDetails.push({
            name: '🇮🇳 Government (CPCB)',
            aqi: cpcbData.aqi,
            stationCount: cpcbData.sourceCount
        });
        // Weight by number of stations
        totalAQI += cpcbData.aqi * cpcbData.sourceCount;
        totalWeight += cpcbData.sourceCount;
    }

    // Process WAQI data
    if (!waqiData.error) {
        sources.push('WAQI');
        sourceDetails.push({
            name: 'WAQI',
            aqi: waqiData.aqi,
            stationCount: waqiData.sourceCount
        });
        // Weight by number of stations
        totalAQI += waqiData.aqi * waqiData.sourceCount;
        totalWeight += waqiData.sourceCount;
    }

    // If no data from either source
    if (sources.length === 0) {
        console.warn(`  ❌ No data available from any source for ${stateName}`);
        return { error: true, message: 'No data available' };
    }

    // Calculate weighted average
    const avgAQI = Math.round(totalAQI / totalWeight);

    // Determine confidence level
    let confidence = 'Low';
    if (sources.length === 2) {
        confidence = 'High'; // Both sources available
    } else if (totalWeight >= 3) {
        confidence = 'Medium'; // Single source but multiple stations
    }

    const result = {
        aqi: avgAQI,
        sources: sources,
        sourceDetails: sourceDetails,
        totalStations: totalWeight,
        confidence: confidence
    };

    console.log(`  ✅ Combined AQI: ${avgAQI} (Sources: ${sources.join(' + ')}, Stations: ${totalWeight})`);

    setCachedAQI(stateName, result);
    return result;
}

// =========================================
// CPCB Government API Integration
// =========================================

/**
 * Fetch AQI data from CPCB (Central Pollution Control Board) - Government of India
 * Uses official data.gov.in API
 */
async function fetchCPCBAQI(stateName) {
    if (!CPCB_API_KEY) return { error: true, message: 'No CPCB key added' };
    try {
        console.log(`🇮🇳 Fetching CPCB data for ${stateName}...`);

        const url = `${CPCB_BASE_URL}?api-key=${CPCB_API_KEY}&format=json&filters[state]=${encodeURIComponent(stateName)}&limit=100`;
        const response = await fetch(url);

        if (!response.ok) {
            console.warn(`  CPCB API error: ${response.status}`);
            return { error: true, message: 'CPCB API error' };
        }

        const result = await response.json();

        // Check if we have valid data
        if (!result.records || !Array.isArray(result.records) || result.records.length === 0) {
            console.warn(`  No CPCB data for ${stateName}`);
            return { error: true, message: 'No CPCB data' };
        }

        // Process stations - group by station and get latest readings
        const stationMap = new Map();

        for (const record of result.records) {
            const station = record.station || 'Unknown';
            const pollutant = record.pollutant_id || '';
            const aqiValue = parseFloat(record.pollutant_avg);

            // Only process valid AQI values
            if (isNaN(aqiValue) || aqiValue <= 0) continue;

            // For PM2.5 and PM10, use the pollutant_avg as AQI indicator
            // CPCB provides multiple pollutants, we focus on PM2.5/PM10 for AQI
            if (pollutant.includes('PM2.5') || pollutant.includes('PM10')) {
                if (!stationMap.has(station)) {
                    stationMap.set(station, []);
                }
                stationMap.get(station).push(aqiValue);
            }
        }

        // Calculate average AQI from all stations
        const stationAverages = [];
        for (const [station, values] of stationMap.entries()) {
            const avg = values.reduce((sum, v) => sum + v, 0) / values.length;
            stationAverages.push({ station, aqi: Math.round(avg) });
        }

        if (stationAverages.length === 0) {
            console.warn(`  No valid CPCB PM data for ${stateName}`);
            return { error: true, message: 'No valid CPCB data' };
        }

        // Calculate overall average
        const totalAQI = stationAverages.reduce((sum, s) => sum + s.aqi, 0);
        const avgAQI = Math.round(totalAQI / stationAverages.length);

        console.log(`  ✓ CPCB: Found ${stationAverages.length} stations. Avg AQI: ${avgAQI}`);

        return {
            aqi: avgAQI,
            sourceCount: stationAverages.length,
            source: 'CPCB',
            stations: stationAverages.slice(0, 5) // Top 5 stations
        };

    } catch (error) {
        console.error(`  CPCB fetch error for ${stateName}:`, error.message);
        return { error: true, message: 'CPCB fetch failed' };
    }
}

/**
 * Rename existing fetchAQI to fetchWAQIAQI for clarity
 * This is the WAQI-only implementation
 */
async function fetchWAQIAQI(stateName) {
    const stateData = STATE_DATA[stateName];
    if (!stateData) {
        console.warn(`❌ No data mapping for state: ${stateName}`);
        return { error: true, message: 'State not mapped' };
    }

    console.log(`🔍 Fetching WAQI data for ${stateName}...`);

    const waqiStations = [];
    const seenUIDs = new Set();

    // Strategy: Search by state name and top cities
    const searchTerms = [stateName];
    if (stateData.cities) {
        searchTerms.push(...stateData.cities.slice(0, 5));
    }

    const promises = searchTerms.map(term => fetchWAQISearchResults(term, stateName));
    const results = await Promise.all(promises);

    for (const stations of results) {
        for (const station of stations) {
            if (!seenUIDs.has(station.uid)) {
                seenUIDs.add(station.uid);
                waqiStations.push(station);
            }
        }
    }

    if (waqiStations.length > 0) {
        const totalAQI = waqiStations.reduce((sum, s) => sum + s.aqi, 0);
        const avgAQI = Math.round(totalAQI / waqiStations.length);

        console.log(`  ✓ WAQI: Found ${waqiStations.length} stations. Avg AQI: ${avgAQI}`);

        return {
            aqi: avgAQI,
            sourceCount: waqiStations.length,
            source: 'WAQI',
            stations: waqiStations.slice(0, 5).map(s => ({
                station: s.station,
                aqi: s.aqi
            }))
        };
    }

    console.warn(`  ❌ No WAQI data for ${stateName}`);
    return { error: true, message: 'No WAQI data' };
}

/**
 * Get search terms for state-level search
 * (Deprecated but kept if needed for specific overrides, currently unused in simplified logic)
 */
/**
 * Get search terms for state-level search
 * Returns a good search keyword for the state
 */
function getStateSearchTerms(stateName) {
    const stateKeywords = {
        'Delhi': 'delhi',
        'Maharashtra': 'maharashtra',
        'Uttar Pradesh': 'uttar pradesh',
        'Tamil Nadu': 'tamil nadu',
        'Karnataka': 'karnataka',
        'West Bengal': 'west bengal',
        'Gujarat': 'gujarat',
        'Rajasthan': 'rajasthan',
        'Punjab': 'punjab',
        'Haryana': 'haryana',
        'Madhya Pradesh': 'madhya pradesh',
        'Bihar': 'bihar',
        'Andhra Pradesh': 'andhra pradesh',
        'Telangana': 'telangana',
        'Kerala': 'kerala',
        'Odisha': 'odisha',
        'Orissa': 'odisha',
        'Jharkhand': 'jharkhand',
        'Chhattisgarh': 'chhattisgarh',
        'Uttarakhand': 'uttarakhand',
        'Uttaranchal': 'uttarakhand',
        'Himachal Pradesh': 'himachal pradesh',
        'Assam': 'assam',
        'Goa': 'goa',
        'Andaman and Nicobar': 'andaman'
    };
    return stateKeywords[stateName] || null;
}

// =========================================
// Cigarette Calculation
// =========================================

/**
 * Calculate cigarette equivalent from AQI
 * Formula: 1 cigarette ≈ 22 AQI (PM2.5)
 */
function calculateCigarettes(aqi) {
    if (!aqi || aqi < 0) return 0;
    // Simple linear approximation based on Berkeley Earth study
    return (aqi / 22).toFixed(1);
}

// =========================================
// UI Helper Functions
// =========================================

/**
 * Get CSS class for AQI severity
 */
function getAQIClass(aqi) {
    if (!aqi && aqi !== 0) return '';
    if (aqi <= 50) return 'aqi-good';
    if (aqi <= 100) return 'aqi-moderate';
    if (aqi <= 150) return 'aqi-unhealthy-sensitive';
    if (aqi <= 200) return 'aqi-unhealthy';
    if (aqi <= 300) return 'aqi-very-unhealthy';
    return 'aqi-hazardous';
}

// =========================================
// Side Panel Management
// =========================================

const sidePanel = document.getElementById('side-panel');
const closeBtn = document.getElementById('close-panel');
let panelRequest = 0;
const panelStateName = document.getElementById('panel-state-name');
const panelCigarettes = document.getElementById('panel-cigarettes');
const panelAQI = document.getElementById('panel-aqi');
const panelSources = document.getElementById('panel-sources');
const panelData = document.getElementById('panel-data');
const panelPlaceholder = document.getElementById('panel-placeholder');

// Close panel event listener
if (closeBtn) {
    closeBtn.addEventListener('click', closeSidePanel);
}

/**
 * Open side panel with state data
 */
function openSidePanel(stateName, data) {
    panelStateName.textContent = stateName;

    // Set colored top border based on AQI level
    const borderColors = {
        'good': '#10b981',           // Green
        'satisfactory': '#84cc16',   // Light Green
        'moderate': '#fbbf24',       // Yellow
        'poor': '#f97316',           // Orange
        'very-poor': '#ef4444',      // Red
        'severe': '#991b1b'          // Dark Red
    };

    let borderColor = '#000000'; // Default black

    if (!data.error && data.aqi != null) {
        const aqiClass = getAQIClass(data.aqi);
        if (aqiClass === 'aqi-good') borderColor = borderColors['good'];
        else if (aqiClass === 'aqi-moderate') borderColor = borderColors['moderate'];
        else if (aqiClass === 'aqi-unhealthy-sensitive') borderColor = borderColors['poor'];
        else if (aqiClass === 'aqi-unhealthy' || aqiClass === 'aqi-very-unhealthy') borderColor = borderColors['very-poor'];
        else if (aqiClass === 'aqi-hazardous') borderColor = borderColors['severe'];
    }

    sidePanel.style.borderTopColor = borderColor;

    if (data.error) {
        panelData.classList.add('hidden');
        panelPlaceholder.classList.remove('hidden');
        if (!WAQI_TOKEN && !CPCB_API_KEY) {
            showKeyForm();
        } else {
            panelPlaceholder.innerHTML = `<p>No live reading for ${stateName} right now.</p>`;
        }
    } else {
        // Show Data
        panelPlaceholder.classList.add('hidden');
        panelData.classList.remove('hidden');

        // ANIMATE NUMBERS (Reduced duration for snappier feel)
        animateValue(panelAQI, 0, data.aqi, 250);
        animateValue(panelCigarettes, 0, calculateCigarettes(data.aqi), 250);
    }

    sidePanel.classList.add('open');
}

/**
 * Close side panel
 */
function closeSidePanel() {
    ++panelRequest;
    sidePanel.classList.remove('open');
}

/**
 * Simple number animation with easing
 */
function animateValue(obj, start, end, duration) {
    const request = panelRequest;
    if (isNaN(end)) {
        obj.textContent = end;
        return;
    }

    let startTimestamp = null;
    const step = (timestamp) => {
        if (request !== panelRequest) return;
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);

        // Easing function: easeOutQuart for smooth deceleration
        const eased = 1 - Math.pow(1 - progress, 4);

        const current = Math.floor(eased * (end - start) + start);
        obj.textContent = obj === panelCigarettes ? (current > 0 ? (Math.round((eased * (end - start) + start) * 10) / 10) + ' 🚬' : 'Calculating...') : current;
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            const finalVal = obj === panelCigarettes ? (Math.round(end * 10) / 10) + ' 🚬' : end;
            obj.textContent = finalVal;
        }
    };
    window.requestAnimationFrame(step);
}

/**
 * Preload all states to eliminate hover delays
 */
async function preloadAllStates() {
    const states = Object.keys(STATE_DATA);
    console.log(`🚀 Starting exhaustive preloading for ${states.length} states...`);

    // Batch size of 5 states every 1.2 seconds to respect rate limits
    const batchSize = 5;
    for (let i = 0; i < states.length; i += batchSize) {
        const batch = states.slice(i, i + batchSize);
        batch.forEach(state => {
            fetchAQI(state).catch(() => { }); // Pre-populate cache
        });
        if (i + batchSize < states.length) {
            await new Promise(resolve => setTimeout(resolve, 1200));
        }
    }
    console.log('✅ Exhaustive preloading complete.');
}

// =========================================
// Map Rendering
// =========================================

async function initMap() {
    const svg = d3.select('#india-map');
    const width = 800;
    const height = 900;

    const projection = d3.geoMercator()
        .center([82, 22])
        .scale(1100)
        .translate([width / 2, height / 2]);

    const path = d3.geoPath().projection(projection);

    try {
        const topoResponse = await fetch('data/india-states.json');
        const geoData = await topoResponse.json();

        svg.selectAll('.state')
            .data(geoData.features)
            .enter()
            .append('path')
            .attr('class', 'state')
            .attr('d', path)
            .attr('data-state', d => {
                // Normalize state name from GeoJSON to match our STATE_DATA keys
                const rawName = d.properties.NAME_1 || d.properties.name;

                // Map GeoJSON names to our app's standard names if needed
                if (rawName === 'Orissa') return 'Odisha';
                if (rawName === 'Uttaranchal') return 'Uttarakhand';
                if (rawName === 'Telangana') return 'Telangana';

                return rawName;
            })
            .on('mouseenter', handleMouseEnter)
            .on('mouseleave', handleMouseLeave)
            .on('click', handleStateClick);

        console.log('✅ Map initialized successfully');

        // Update Footer - Dual Source Mode
        const footerText = document.getElementById('active-sources-text');
        const footerNote = document.querySelector('.footer-note');
        if (footerText) {
            footerText.textContent = 'CPCB + WAQI';
        }
        if (footerNote) {
            footerNote.style.display = 'none'; // Clean look
        }

        console.log('\n📡 API Status: Dual-Source Mode (CPCB + WAQI Active)');

    } catch (error) {
        console.error('Error loading map:', error);
        svg.append('text')
            .attr('x', width / 2)
            .attr('y', height / 2)
            .attr('text-anchor', 'middle')
            .attr('fill', '#000000') // Updated color
            .attr('font-family', 'Inter, sans-serif') // Updated font
            .text('Error loading map data.');
    }
}

// =========================================
// Event Handlers
// =========================================

let currentHoveredState = null;

async function handleMouseEnter(event, d) {
    // Use normalized state name from the element attribute
    const stateName = d3.select(this).attr('data-state') || d.properties.NAME_1 || d.properties.name || 'Unknown';

    if (currentHoveredState === stateName) return;
    currentHoveredState = stateName;

    const element = d3.select(this);

    // Check if we have cached data for instant feedback
    const cachedData = getCachedAQI(stateName);

    if (cachedData && !cachedData.error) {
        // Instant feedback with cached data
        const colorClass = getAQIClass(cachedData.aqi);
        element.classed(colorClass, true);
    } else {
        // Fetch data in background without showing loading state
        fetchAQI(stateName).then(data => {
            // Only apply if still hovering the same state
            if (currentHoveredState === stateName && !data.error) {
                const colorClass = getAQIClass(data.aqi);
                element.classed(colorClass, true);
            }
        });
    }
}

function handleMouseLeave(event) {
    currentHoveredState = null;

    // Remove all possible AQI classes
    d3.select(this)
        .classed('loading', false)
        .classed('aqi-good', false)
        .classed('aqi-moderate', false)
        .classed('aqi-unhealthy-sensitive', false)
        .classed('aqi-unhealthy', false)
        .classed('aqi-very-unhealthy', false)
        .classed('aqi-hazardous', false);
}

async function handleStateClick(event, d) {
    // Read the normalized name we set in initMap
    const stateName = d3.select(this).attr('data-state') || d.properties.NAME_1 || d.properties.name || 'Unknown';

    const request = ++panelRequest;
    panelStateName.textContent = stateName;
    panelData.classList.add('hidden');
    panelPlaceholder.textContent = 'Loading air quality…';
    panelPlaceholder.classList.remove('hidden');
    sidePanel.style.borderTopColor = '';
    sidePanel.classList.add('open');
    try {
        const data = await fetchAQI(stateName);
        if (request === panelRequest) openSidePanel(stateName, data);
    } catch (error) {
        if (request !== panelRequest) return;
        panelPlaceholder.textContent = 'Could not load air quality. Select the state to retry.';
        console.error('AQI request failed', error);
    }
}

// =========================================
// Initialize Application
// =========================================

// =========================================
// Debugging (Visual Console)
// =========================================

function createDebugConsole() {
    const debugDiv = document.createElement('div');
    debugDiv.id = 'debug-console';
    debugDiv.style.position = 'fixed';
    debugDiv.style.bottom = '0';
    debugDiv.style.right = '0';
    debugDiv.style.width = '300px';
    debugDiv.style.height = '200px';
    debugDiv.style.backgroundColor = 'rgba(0,0,0,0.8)';
    debugDiv.style.color = '#00ff00';
    debugDiv.style.fontFamily = 'monospace';
    debugDiv.style.fontSize = '10px';
    debugDiv.style.overflowY = 'auto';
    debugDiv.style.zIndex = '9999';
    debugDiv.style.padding = '10px';
    debugDiv.style.pointerEvents = 'none'; // Click through
    document.body.appendChild(debugDiv);

    // Override console.log
    const oldLog = console.log;
    console.log = function (...args) {
        oldLog.apply(console, args);
        const msg = args.join(' ');
        const p = document.createElement('div');
        p.textContent = `> ${msg}`;
        p.style.borderBottom = '1px solid #333';
        debugDiv.appendChild(p);
        debugDiv.scrollTop = debugDiv.scrollHeight;
    };

    // Override console.warn
    const oldWarn = console.warn;
    console.warn = function (...args) {
        oldWarn.apply(console, args);
        const msg = args.join(' ');
        const p = document.createElement('div');
        p.textContent = `⚠️ ${msg}`;
        p.style.color = 'yellow';
        debugDiv.appendChild(p);
        debugDiv.scrollTop = debugDiv.scrollHeight;
    };
}

document.addEventListener('DOMContentLoaded', () => {
    initMap();

    // Start preloading after a short delay to prioritize initial map render
    setTimeout(preloadAllStates, 200);
});


// =========================================
// Free token form (saved only in this browser)
// =========================================

function showKeyForm() {
    panelPlaceholder.innerHTML = `
        <p>This map needs a free data token to show live readings.</p>
        <form id="key-form" class="key-form">
            <label for="waqi-token">WAQI token (<a href="https://aqicn.org/data-platform/token/" target="_blank" rel="noopener noreferrer">get one free</a>)</label>
            <input id="waqi-token" type="text" autocomplete="off" required>
            <label for="cpcb-key">data.gov.in key (optional)</label>
            <input id="cpcb-key" type="text" autocomplete="off">
            <button type="submit">Save and load the map</button>
        </form>
        <p class="key-note">Your token stays in this browser.</p>`;
    document.getElementById('key-form').addEventListener('submit', (event) => {
        event.preventDefault();
        localStorage.setItem('waqi_token', document.getElementById('waqi-token').value.trim());
        localStorage.setItem('cpcb_key', document.getElementById('cpcb-key').value.trim());
        location.reload();
    });
}

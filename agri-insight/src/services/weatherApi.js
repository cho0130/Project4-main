import axios from 'axios';

const API_KEY = 'CWA-1803B869-D9C7-4C9E-941F-76A56EE80FD6';
const BASE_URL = 'https://opendata.cwa.gov.tw/api/v1/rest/datastore/O-A0003-001';

// Mapping of counties to representative Station Names (or we can filter the big list)
// This is a simplified list for demo purposes.
const COUNTY_STATION_MAP = {
    '臺北市': '臺北',
    '新北市': '板橋',
    '桃園市': '桃園',
    '臺中市': '臺中',
    '臺南市': '臺南',
    '高雄市': '高雄',
    '基隆市': '基隆',
    '新竹縣': '新竹',
    '新竹市': '新竹',
    '苗栗縣': '苗栗',
    '彰化縣': '彰化',
    '南投縣': '日月潭',
    '雲林縣': '雲林', // Check if exists, otherwise fallback
    '嘉義縣': '嘉義',
    '嘉義市': '嘉義',
    '屏東縣': '恆春',
    '宜蘭縣': '宜蘭',
    '花蓮縣': '花蓮',
    '臺東縣': '臺東',
    '澎湖縣': '澎湖',
    '金門縣': '金門',
    '連江縣': '馬祖',
};

export const fetchWeather = async (locationName = '臺北市') => {
    try {
        // Note: In a real production app, we should proxy this request to avoid exposing the API key 
        // and to handle CORS if the CWA API doesn't support it from localhost.
        // CWA API usually supports CORS but let's be safe.

        const stationName = COUNTY_STATION_MAP[locationName] || locationName;

        const response = await axios.get(BASE_URL, {
            params: {
                Authorization: API_KEY,
                format: 'JSON',
                StationName: stationName,
                // If StationName filtering doesn't work as expected (sometimes it needs exact match or ID),
                // we might need to fetch all and filter. But let's try this first.
            }
        });

        if (response.data.success === 'true' && response.data.records.Station.length > 0) {
            const stationData = response.data.records.Station[0];
            const weatherElement = stationData.WeatherElement;

            return {
                location: stationData.StationName,
                temp: weatherElement.AirTemperature,
                humidity: weatherElement.RelativeHumidity,
                windSpeed: weatherElement.WindSpeed,
                weather: weatherElement.Weather, // e.g., "多雲"
                rain: weatherElement.Now.Precipitation, // Rainfall
                timestamp: stationData.ObsTime.DateTime,
            };
        } else {
            throw new Error('No data found');
        }
    } catch (error) {
        console.warn('API Request failed, using mock data:', error);
        return getMockWeather(locationName);
    }
};

const getMockWeather = (location) => {
    return {
        location: location,
        temp: (20 + Math.random() * 10).toFixed(1),
        humidity: Math.floor(60 + Math.random() * 30),
        windSpeed: (Math.random() * 5).toFixed(1),
        weather: ['晴', '多雲', '陰', '小雨'][Math.floor(Math.random() * 4)],
        rain: (Math.random() * 10).toFixed(1),
        timestamp: new Date().toISOString(),
        isMock: true
    };
};

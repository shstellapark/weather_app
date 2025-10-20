import { WeatherData, WeatherError, CitySearchResult, LocationData, OneCallResponse, Forecast5dResponse, DailySummary, HourlySummary } from '@/types/weather';

const API_BASE_URL = process.env.NEXT_PUBLIC_WEATHER_API_URL || 'https://api.openweathermap.org/data/2.5';
const API_KEY = process.env.NEXT_PUBLIC_WEATHER_API_KEY;

if (!API_KEY) {
  console.warn('OpenWeatherMap API key is not set. Please add NEXT_PUBLIC_WEATHER_API_KEY to your .env.local file');
}

// API 키 확인
export function isApiKeySet(): boolean {
  return !!API_KEY;
}

// 도시명으로 날씨 조회
export async function getWeatherByCity(city: string): Promise<WeatherData> {
  if (!API_KEY) {
    throw new Error('API key is not configured');
  }

  const url = `${API_BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=kr`;
  
  const response = await fetch(url);
  
  if (!response.ok) {
    const errorData: WeatherError = await response.json();
    throw new Error(errorData.message || 'Failed to fetch weather data');
  }
  
  return response.json();
}

// 위도/경도로 날씨 조회
export async function getWeatherByCoordinates(lat: number, lon: number): Promise<WeatherData> {
  if (!API_KEY) {
    throw new Error('API key is not configured');
  }

  const url = `${API_BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=kr`;
  
  const response = await fetch(url);
  
  if (!response.ok) {
    const errorData: WeatherError = await response.json();
    throw new Error(errorData.message || 'Failed to fetch weather data');
  }
  
  return response.json();
}

// 7일 일기예보 (One Call 3.0)
export async function getWeeklyForecast(lat: number, lon: number): Promise<OneCallResponse> {
  if (!API_KEY) {
    throw new Error('API key is not configured');
  }

  // exclude로 불필요한 섹션 제거, metric/kr 설정
  const url = `https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lon}&exclude=minutely,hourly,current,alerts&appid=${API_KEY}&units=metric&lang=kr`;

  const response = await fetch(url);
  if (!response.ok) {
    const errorData: WeatherError = await response.json();
    throw new Error(errorData.message || 'Failed to fetch weekly forecast');
  }
  return response.json();
}

// 무료 5일/3시간 예보를 일별 요약으로 변환
export async function getFiveDayDailySummary(lat: number, lon: number): Promise<DailySummary[]> {
  if (!API_KEY) {
    throw new Error('API key is not configured');
  }

  const url = `${API_BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=kr`;
  const response = await fetch(url);
  if (!response.ok) {
    const errorData: WeatherError = await response.json();
    throw new Error(errorData.message || 'Failed to fetch 5-day forecast');
  }
  const data: Forecast5dResponse = await response.json();

  // 날짜별 그룹핑
  const byDate = new Map<string, Forecast5dResponse["list"]>();
  for (const item of data.list) {
    const dateKey = item.dt_txt.slice(0, 10); // YYYY-MM-DD
    if (!byDate.has(dateKey)) byDate.set(dateKey, []);
    byDate.get(dateKey)!.push(item);
  }

  const summaries: DailySummary[] = [];
  for (const [date, items] of byDate) {
    // 정오(12:00:00) 또는 가장 가까운 시간대 선택
    const target = items.find((i) => i.dt_txt.endsWith('12:00:00')) ?? items[Math.floor(items.length / 2)];
    const temps = items.map(i => [i.main.temp_min, i.main.temp_max]).flat();
    const temp_min = Math.round(Math.min(...temps));
    const temp_max = Math.round(Math.max(...temps));
    const w = target.weather[0];

    summaries.push({
      dt: Math.floor(new Date(date + 'T12:00:00Z').getTime() / 1000),
      temp_min,
      temp_max,
      icon: w.icon,
      main: w.main,
      description: w.description,
    });
  }

  // 최대 5일치만 반환
  return summaries.slice(0, 5);
}

// 다음 24시간(3시간 간격 최대 8개) 시간별 요약
export async function getNext24hHourly(lat: number, lon: number): Promise<HourlySummary[]> {
  if (!API_KEY) throw new Error('API key is not configured');
  const url = `${API_BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=kr`;
  const response = await fetch(url);
  if (!response.ok) {
    const errorData: WeatherError = await response.json();
    throw new Error(errorData.message || 'Failed to fetch hourly forecast');
  }
  const data: Forecast5dResponse = await response.json();
  return data.list.slice(0, 8).map(item => ({
    dt: item.dt,
    temp: Math.round(item.main.temp),
    icon: item.weather[0]?.icon ?? '01d',
    description: item.weather[0]?.description ?? '',
  }));
}

// 도시 검색 (자동완성용)
export async function searchCities(query: string, limit: number = 5): Promise<CitySearchResult[]> {
  if (!API_KEY) {
    throw new Error('API key is not configured');
  }

  // Geocoding API v1 (Direct Geocoding). 한국어 검색/표시 지원: lang=kr
  const url = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=${limit}&appid=${API_KEY}&lang=kr`;

  const response = await fetch(url);
  if (!response.ok) {
    const errorData: WeatherError = await response.json();
    throw new Error(errorData.message || 'Failed to search cities');
  }
  const data = await response.json();
  // direct geocoding 응답: [{ name, local_names, lat, lon, country, state }]
  return (data as Array<{ name: string; local_names?: Record<string, string>; lat: number; lon: number; country: string; state?: string }>).map((item) => {
    const local = item.local_names || {};
    // 한글(local.ko)이 있으면 우선 사용, 없으면 기본 name 사용
    const displayName: string = local.ko || item.name;
    return {
      name: displayName,
      country: item.country,
      state: item.state,
      lat: item.lat,
      lon: item.lon,
    } as CitySearchResult;
  });
}

// 현재 위치 가져오기
export function getCurrentLocation(): Promise<LocationData> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        let message = '위치 정보를 가져올 수 없습니다.';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = '위치 접근이 거부되었습니다. 브라우저 설정에서 위치 권한을 허용해주세요.';
            break;
          case error.POSITION_UNAVAILABLE:
            message = '위치 정보를 사용할 수 없습니다.';
            break;
          case error.TIMEOUT:
            message = '위치 정보 요청이 시간 초과되었습니다.';
            break;
        }
        
        reject(new Error(message));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5분
      }
    );
  });
}

// 날씨 데이터 포맷팅 유틸리티
export function formatWeatherData(data: WeatherData) {
  const weather = data.weather[0];
  const main = data.main;
  const wind = data.wind;
  const sys = data.sys;

  return {
    city: data.name,
    country: sys.country,
    temperature: Math.round(main.temp),
    feelsLike: Math.round(main.feels_like),
    description: weather.description,
    icon: weather.icon,
    humidity: main.humidity,
    pressure: main.pressure,
    windSpeed: wind.speed,
    windDirection: wind.deg,
    visibility: data.visibility,
    clouds: data.clouds.all,
    sunrise: new Date(sys.sunrise * 1000),
    sunset: new Date(sys.sunset * 1000),
    lastUpdated: new Date(data.dt * 1000),
  };
}

// 온도 단위 변환
export function convertTemperature(temp: number, fromUnit: 'celsius' | 'fahrenheit', toUnit: 'celsius' | 'fahrenheit'): number {
  if (fromUnit === toUnit) return temp;
  
  if (fromUnit === 'celsius' && toUnit === 'fahrenheit') {
    return (temp * 9/5) + 32;
  } else if (fromUnit === 'fahrenheit' && toUnit === 'celsius') {
    return (temp - 32) * 5/9;
  }
  
  return temp;
}

// 풍속 단위 변환 (m/s to km/h)
export function convertWindSpeed(speed: number, fromUnit: 'm/s' | 'km/h', toUnit: 'm/s' | 'km/h'): number {
  if (fromUnit === toUnit) return speed;
  
  if (fromUnit === 'm/s' && toUnit === 'km/h') {
    return speed * 3.6;
  } else if (fromUnit === 'km/h' && toUnit === 'm/s') {
    return speed / 3.6;
  }
  
  return speed;
}


// OpenWeatherMap API 응답 타입 정의

export interface WeatherData {
  coord: {
    lon: number;
    lat: number;
  };
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
  base: string;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
    sea_level?: number;
    grnd_level?: number;
  };
  visibility: number;
  wind: {
    speed: number;
    deg: number;
    gust?: number;
  };
  clouds: {
    all: number;
  };
  dt: number;
  sys: {
    type?: number;
    id?: number;
    country: string;
    sunrise: number;
    sunset: number;
  };
  timezone: number;
  id: number;
  name: string;
  cod: number;
}

export interface WeatherError {
  cod: string;
  message: string;
}

// 날씨 아이콘 매핑
export const WEATHER_ICONS: Record<string, string> = {
  '01d': '☀️', // clear sky day
  '01n': '🌙', // clear sky night
  '02d': '⛅', // few clouds day
  '02n': '☁️', // few clouds night
  '03d': '☁️', // scattered clouds
  '03n': '☁️',
  '04d': '☁️', // broken clouds
  '04n': '☁️',
  '09d': '🌧️', // shower rain
  '09n': '🌧️',
  '10d': '🌦️', // rain day
  '10n': '🌧️', // rain night
  '11d': '⛈️', // thunderstorm
  '11n': '⛈️',
  '13d': '❄️', // snow
  '13n': '❄️',
  '50d': '🌫️', // mist
  '50n': '🌫️',
};

// 날씨 상태 한국어 매핑
export const WEATHER_DESCRIPTIONS: Record<string, string> = {
  'clear sky': '맑음',
  'few clouds': '구름 조금',
  'scattered clouds': '구름 많음',
  'broken clouds': '흐림',
  'shower rain': '소나기',
  'rain': '비',
  'thunderstorm': '뇌우',
  'snow': '눈',
  'mist': '안개',
  'fog': '안개',
  'haze': '실안개',
  'dust': '먼지',
  'sand': '모래',
  'ash': '재',
  'squall': '돌풍',
  'tornado': '토네이도',
};

// 도시 검색 결과 타입
export interface CitySearchResult {
  name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
}

// 위치 정보 타입
export interface LocationData {
  latitude: number;
  longitude: number;
  city?: string;
  country?: string;
}

// One Call 7일 예보 타입
export interface DailyForecast {
  dt: number;
  sunrise: number;
  sunset: number;
  moonrise: number;
  moonset: number;
  moon_phase: number;
  temp: {
    day: number;
    min: number;
    max: number;
    night: number;
    eve: number;
    morn: number;
  };
  feels_like: {
    day: number;
    night: number;
    eve: number;
    morn: number;
  };
  pressure: number;
  humidity: number;
  wind_speed: number;
  wind_deg: number;
  wind_gust?: number;
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
  clouds: number;
  pop: number; // probability of precipitation
  rain?: number;
  snow?: number;
  uvi: number;
}

export interface OneCallResponse {
  lat: number;
  lon: number;
  timezone: string;
  timezone_offset: number;
  daily: DailyForecast[];
}

// 무료 5일/3시간 예보 응답 타입 (요약용으로 사용)
export interface Forecast3hItem {
  dt: number;
  main: {
    temp: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
  };
  weather: Array<{ id: number; main: string; description: string; icon: string }>;
  wind: { speed: number; deg: number };
  dt_txt: string;
}

export interface Forecast5dResponse {
  cod: string;
  message: number;
  cnt: number;
  list: Forecast3hItem[];
  city: { name: string; country: string; coord: { lat: number; lon: number } };
}

export interface DailySummary {
  dt: number; // day timestamp at noon
  temp_min: number;
  temp_max: number;
  icon: string;
  main: string;
  description: string;
}

export interface HourlySummary {
  dt: number; // timestamp
  temp: number;
  icon: string;
  description: string;
}


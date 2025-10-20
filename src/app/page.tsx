"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { WeatherSearch } from "@/components/weather-search";
import { WeatherCard } from "@/components/weather-card";
import { WeatherData } from "@/types/weather";
import { OneCallResponse } from "@/types/weather";
import { getFiveDayDailySummary } from "@/lib/weather-api";
import { WeeklyForecast } from "@/components/weekly-forecast";
import { HourlyForecast } from "@/components/hourly-forecast";
import { getNext24hHourly } from "@/lib/weather-api";
import { AlertCircle, Loader2 } from "lucide-react";

export default function Home() {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [weekly, setWeekly] = useState<OneCallResponse | null>(null);
  const [hourly, setHourly] = useState<import("@/types/weather").HourlySummary[] | null>(null);

  const handleWeatherData = async (data: WeatherData) => {
    setWeatherData(data);
    setError(null);
    try {
      const daily = await getFiveDayDailySummary(data.coord.lat, data.coord.lon);
      setWeekly({
        lat: data.coord.lat,
        lon: data.coord.lon,
        timezone: 'local',
        timezone_offset: 0,
        daily: daily.map(d => ({
          dt: d.dt,
          sunrise: d.dt,
          sunset: d.dt,
          moonrise: d.dt,
          moonset: d.dt,
          moon_phase: 0,
          temp: { day: (d.temp_min + d.temp_max)/2, min: d.temp_min, max: d.temp_max, night: d.temp_min, eve: d.temp_max, morn: d.temp_min },
          feels_like: { day: (d.temp_min + d.temp_max)/2, night: d.temp_min, eve: d.temp_max, morn: d.temp_min },
          pressure: 0,
          humidity: 0,
          wind_speed: 0,
          wind_deg: 0,
          weather: [{ id: 0, main: d.main, description: d.description, icon: d.icon }],
          clouds: 0,
          pop: 0,
          uvi: 0,
        }))
      });
      // 시간별(다음 24시간)
      const next24 = await getNext24hHourly(data.coord.lat, data.coord.lon);
      setHourly(next24);
    } catch (e) {
      console.warn('5일 예보 로딩 실패', e);
      setWeekly(null);
      setHourly(null);
    }
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    setWeatherData(null);
  };

  const handleLoading = (loading: boolean) => {
    setIsLoading(loading);
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="container mx-auto max-w-4xl py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            🌤️ Weather App
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            실시간 날씨 정보를 확인하세요
          </p>
        </div>

        {/* Search Section */}
        <WeatherSearch
          onWeatherData={handleWeatherData}
          onError={handleError}
          onLoading={handleLoading}
        />

        {/* Loading State */}
        {isLoading && (
          <Card className="mb-6">
            <CardContent className="flex items-center justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin mr-3" />
              <span>날씨 정보를 가져오는 중...</span>
            </CardContent>
          </Card>
        )}

        {/* Error State */}
        {error && (
          <Card className="mb-6 border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
            <CardContent className="flex items-center gap-3 py-4">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <span className="text-red-700 dark:text-red-300">{error}</span>
            </CardContent>
          </Card>
        )}

        {/* Weather Data */}
        {weatherData && (
          <div className="mb-6">
            <WeatherCard data={weatherData} />
          </div>
        )}

        {weekly && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>5일 예보</CardTitle>
              <CardDescription>
                선택한 지역의 5일 간 일별 요약 예보입니다
              </CardDescription>
            </CardHeader>
            <CardContent>
              <WeeklyForecast forecast={weekly} />
            </CardContent>
          </Card>
        )}

        {hourly && (
          <div className="mb-6">
            <CardHeader className="px-0">
              <CardTitle>시간별 예보 (24시간)</CardTitle>
            </CardHeader>
            <HourlyForecast items={hourly} />
          </div>
        )}

      </div>
    </div>
  );
}

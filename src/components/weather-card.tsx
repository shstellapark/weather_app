"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { WeatherData, WEATHER_ICONS, WEATHER_DESCRIPTIONS } from "@/types/weather";
import { formatWeatherData } from "@/lib/weather-api";
import { 
  Eye, 
  Wind, 
  Droplets, 
  Gauge, 
  Sunrise, 
  Sunset,
  Cloud,
  RefreshCw
} from "lucide-react";

interface WeatherCardProps {
  data: WeatherData;
  onRefresh?: () => void;
  isLoading?: boolean;
}

export function WeatherCard({ data, onRefresh, isLoading = false }: WeatherCardProps) {
  const formattedData = formatWeatherData(data);
  const weather = data.weather[0];
  
  // 날씨 아이콘과 설명
  const weatherIcon = WEATHER_ICONS[weather.icon] || '🌤️';
  const weatherDescription = WEATHER_DESCRIPTIONS[weather.main.toLowerCase()] || weather.description;

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl">{formattedData.city}</CardTitle>
            <CardDescription className="text-lg">
              {formattedData.country}
            </CardDescription>
          </div>
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="p-2 hover:bg-muted rounded-full transition-colors disabled:opacity-50"
              aria-label="새로고침"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
        <div className="text-sm text-muted-foreground">
          마지막 업데이트: {formattedData.lastUpdated.toLocaleString('ko-KR')}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* 메인 날씨 정보 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-6xl">{weatherIcon}</div>
            <div>
              <div className="text-5xl font-bold">{formattedData.temperature}°C</div>
              <div className="text-lg text-muted-foreground">{weatherDescription}</div>
              <div className="text-sm text-muted-foreground">
                체감 {formattedData.feelsLike}°C
              </div>
            </div>
          </div>
        </div>

        {/* 상세 정보 그리드 */}
        <div className="grid grid-cols-2 gap-4">
          {/* 습도 */}
          <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
            <Droplets className="w-5 h-5 text-blue-500" />
            <div>
              <div className="text-sm text-muted-foreground">습도</div>
              <div className="font-semibold">{formattedData.humidity}%</div>
            </div>
          </div>

          {/* 풍속 */}
          <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
            <Wind className="w-5 h-5 text-green-500" />
            <div>
              <div className="text-sm text-muted-foreground">풍속</div>
              <div className="font-semibold">{formattedData.windSpeed.toFixed(1)} m/s</div>
            </div>
          </div>

          {/* 기압 */}
          <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
            <Gauge className="w-5 h-5 text-purple-500" />
            <div>
              <div className="text-sm text-muted-foreground">기압</div>
              <div className="font-semibold">{formattedData.pressure} hPa</div>
            </div>
          </div>

          {/* 가시거리 */}
          <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
            <Eye className="w-5 h-5 text-orange-500" />
            <div>
              <div className="text-sm text-muted-foreground">가시거리</div>
              <div className="font-semibold">
                {formattedData.visibility >= 1000 
                  ? `${(formattedData.visibility / 1000).toFixed(1)} km`
                  : `${formattedData.visibility} m`
                }
              </div>
            </div>
          </div>
        </div>

        {/* 일출/일몰 정보 */}
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-100 to-pink-100 dark:from-orange-900/20 dark:to-pink-900/20 rounded-lg">
          <div className="flex items-center gap-2">
            <Sunrise className="w-5 h-5 text-orange-500" />
            <div>
              <div className="text-sm text-muted-foreground">일출</div>
              <div className="font-semibold">
                {formattedData.sunrise.toLocaleTimeString('ko-KR', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Sunset className="w-5 h-5 text-pink-500" />
            <div>
              <div className="text-sm text-muted-foreground">일몰</div>
              <div className="font-semibold">
                {formattedData.sunset.toLocaleTimeString('ko-KR', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 구름 정보 */}
        {formattedData.clouds > 0 && (
          <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
            <Cloud className="w-5 h-5 text-gray-500" />
            <div>
              <div className="text-sm text-muted-foreground">구름</div>
              <div className="font-semibold">{formattedData.clouds}%</div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}



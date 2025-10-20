"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandItem, CommandList } from "@/components/ui/command";
import { Search, MapPin, Loader2 } from "lucide-react";
import { searchCities, getCurrentLocation, getWeatherByCoordinates, isApiKeySet } from "@/lib/weather-api";
import { CitySearchResult, WeatherData } from "@/types/weather";

interface WeatherSearchProps {
  onWeatherData: (data: WeatherData) => void;
  onError: (error: string) => void;
  onLoading: (loading: boolean) => void;
}

export function WeatherSearch({ onWeatherData, onError, onLoading }: WeatherSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<CitySearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // API 키 확인
  useEffect(() => {
    if (!isApiKeySet()) {
      onError("OpenWeatherMap API 키가 설정되지 않았습니다. .env.local 파일을 확인해주세요.");
    }
  }, [onError]);

  // 도시 검색 (디바운싱)
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      setShowSuggestions(false);
      return;
    }

    // 이전 타이머 취소
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // 300ms 후에 검색 실행
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        setIsSearching(true);
        const results = await searchCities(searchQuery, 5);
        setSearchResults(results);
        setShowSuggestions(true);
      } catch (error) {
        console.error("도시 검색 실패:", error);
        onError("도시 검색 중 오류가 발생했습니다.");
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery, onError]);

  // 도시 선택 처리
  const handleCitySelect = async (city: CitySearchResult) => {
    try {
      onLoading(true);
      setSearchQuery(`${city.name}, ${city.country}`);
      setShowSuggestions(false);
      
      const weatherData = await getWeatherByCoordinates(city.lat, city.lon);
      onWeatherData(weatherData);
    } catch (error) {
      console.error("날씨 데이터 조회 실패:", error);
      onError(error instanceof Error ? error.message : "날씨 정보를 가져올 수 없습니다.");
    } finally {
      onLoading(false);
    }
  };

  // 현재 위치로 날씨 조회
  const handleCurrentLocation = async () => {
    try {
      setIsLoadingLocation(true);
      onLoading(true);
      
      const location = await getCurrentLocation();
      const weatherData = await getWeatherByCoordinates(location.latitude, location.longitude);
      onWeatherData(weatherData);
      
      setSearchQuery(`${weatherData.name}, ${weatherData.sys.country}`);
    } catch (error) {
      console.error("현재 위치 조회 실패:", error);
      onError(error instanceof Error ? error.message : "현재 위치를 가져올 수 없습니다.");
    } finally {
      setIsLoadingLocation(false);
      onLoading(false);
    }
  };

  // 입력창 포커스 아웃 처리
  const handleInputBlur = () => {
    // 약간의 지연을 두어 클릭 이벤트가 먼저 처리되도록 함
    setTimeout(() => setShowSuggestions(false), 200);
  };

  return (
    <Card className="relative">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="w-5 h-5" />
          지역 검색
        </CardTitle>
        <CardDescription>
          도시명을 입력하거나 현재 위치를 사용하세요
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Input
            placeholder="도시명을 입력하세요 (예: Seoul, Busan)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => searchQuery.length >= 2 && setShowSuggestions(true)}
            onBlur={handleInputBlur}
            className="w-full"
          />
          
          {/* 검색 결과 드롭다운 */}
          {showSuggestions && (searchResults.length > 0 || isSearching) && (
            <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-background border rounded-md shadow-lg">
              <Command>
                <CommandList>
                  {isSearching ? (
                    <div className="flex items-center justify-center p-4">
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      검색 중...
                    </div>
                  ) : searchResults.length > 0 ? (
                    <CommandGroup>
                      {searchResults.map((city, index) => (
                        <CommandItem
                          key={`${city.name}-${city.country}-${index}`}
                          onSelect={() => handleCitySelect(city)}
                          className="cursor-pointer"
                        >
                          <MapPin className="w-4 h-4 mr-2" />
                          <div>
                            <div className="font-medium">{city.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {city.country}
                              {city.state && `, ${city.state}`}
                            </div>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  ) : (
                    <CommandEmpty>검색 결과가 없습니다.</CommandEmpty>
                  )}
                </CommandList>
              </Command>
            </div>
          )}
        </div>

        <Button
          onClick={handleCurrentLocation}
          disabled={isLoadingLocation}
          variant="outline"
          className="w-full"
        >
          {isLoadingLocation ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <MapPin className="w-4 h-4 mr-2" />
          )}
          현재 위치로 찾기
        </Button>
      </CardContent>
    </Card>
  );
}



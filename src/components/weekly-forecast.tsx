"use client";

import { Card, CardContent } from "@/components/ui/card";
import { OneCallResponse, WEATHER_ICONS, WEATHER_DESCRIPTIONS } from "@/types/weather";

interface MinimalDay {
    dt: number;
    temp: { min: number; max: number };
    weather: Array<{ icon: string; main: string; description: string }>;
}
type WeeklyData = OneCallResponse | { daily: MinimalDay[] };

interface WeeklyForecastProps {
    forecast: WeeklyData;
}

function formatDay(ts: number): string {
	return new Date(ts * 1000).toLocaleDateString("ko-KR", { weekday: "short" });
}

function pickIcon(code: string): string {
	return WEATHER_ICONS[code] || "🌤️";
}

function pickDesc(main: string, description: string): string {
	return WEATHER_DESCRIPTIONS[main.toLowerCase()] || description;
}

export function WeeklyForecast({ forecast }: WeeklyForecastProps) {
	return (
		<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
            {forecast.daily.slice(0, 7).map((day: MinimalDay, idx: number) => {
				const icon = day.weather[0]?.icon ?? "01d";
				const main = day.weather[0]?.main ?? "Clear";
				const desc = day.weather[0]?.description ?? "";
				return (
					<Card key={`${day.dt}-${idx}`} className="text-center">
						<CardContent className="py-4">
							<div className="text-sm text-muted-foreground">{formatDay(day.dt)}</div>
							<div className="text-3xl my-2">{pickIcon(icon)}</div>
							<div className="text-xs text-muted-foreground mb-2">{pickDesc(main, desc)}</div>
							<div className="flex items-center justify-center gap-2">
								<span className="font-semibold">{Math.round(day.temp.max)}°</span>
								<span className="text-muted-foreground">/{Math.round(day.temp.min)}°</span>
							</div>
						</CardContent>
					</Card>
				);
			})}
		</div>
	);
}

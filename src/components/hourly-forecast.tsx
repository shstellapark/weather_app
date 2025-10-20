"use client";

import { Card, CardContent } from "@/components/ui/card";
import { HourlySummary, WEATHER_ICONS } from "@/types/weather";

interface HourlyForecastProps {
	items: HourlySummary[];
}

function formatHour(ts: number) {
	return new Date(ts * 1000).toLocaleTimeString("ko-KR", { hour: "2-digit" });
}

export function HourlyForecast({ items }: HourlyForecastProps) {
	return (
		<Card>
			<CardContent className="py-4">
				<div className="flex gap-3 overflow-x-auto no-scrollbar">
					{items.map((h) => (
						<div key={h.dt} className="min-w-[84px] px-3 py-2 border rounded-lg bg-background/60 text-center">
							<div className="text-xs text-muted-foreground">{formatHour(h.dt)}</div>
							<div className="text-2xl my-1">{WEATHER_ICONS[h.icon] || '🌤️'}</div>
							<div className="text-sm font-semibold">{h.temp}°C</div>
						</div>
					))}
				</div>
			</CardContent>
		</Card>
	);
}

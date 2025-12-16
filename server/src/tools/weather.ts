import { tool } from 'ai';
import { z } from 'zod';

// Mock weather data - in production, you'd call a real weather API
const mockWeatherData: Record<string, { temp: number; condition: string; humidity: number }> = {
  'new york': { temp: 45, condition: 'Cloudy', humidity: 65 },
  'los angeles': { temp: 72, condition: 'Sunny', humidity: 40 },
  'chicago': { temp: 38, condition: 'Windy', humidity: 55 },
  'miami': { temp: 78, condition: 'Partly Cloudy', humidity: 75 },
  'seattle': { temp: 52, condition: 'Rainy', humidity: 80 },
  'denver': { temp: 55, condition: 'Clear', humidity: 30 },
  'boston': { temp: 42, condition: 'Overcast', humidity: 60 },
  'san francisco': { temp: 58, condition: 'Foggy', humidity: 70 },
  'london': { temp: 48, condition: 'Rainy', humidity: 85 },
  'tokyo': { temp: 60, condition: 'Clear', humidity: 50 },
  'paris': { temp: 52, condition: 'Cloudy', humidity: 65 },
  'sydney': { temp: 75, condition: 'Sunny', humidity: 55 },
};

export const weatherTool = tool({
  description: 'Get current weather information for a city',
  inputSchema: z.object({
    location: z.string().describe('The city name to get weather for'),
  }),
  execute: async ({ location }: { location: string }) => {
    const normalizedLocation = location.toLowerCase().trim();
    const weather = mockWeatherData[normalizedLocation];

    if (weather) {
      return {
        location,
        temperature: `${weather.temp}°F`,
        condition: weather.condition,
        humidity: `${weather.humidity}%`,
      };
    }

    // Generate random weather for unknown cities
    const randomTemp = Math.floor(Math.random() * 60) + 30;
    const conditions = ['Sunny', 'Cloudy', 'Partly Cloudy', 'Rainy', 'Clear'];
    const randomCondition = conditions[Math.floor(Math.random() * conditions.length)];
    const randomHumidity = Math.floor(Math.random() * 50) + 30;

    return {
      location,
      temperature: `${randomTemp}°F`,
      condition: randomCondition,
      humidity: `${randomHumidity}%`,
      note: 'Weather data simulated for this location',
    };
  },
});

import { z, ZodError } from 'zod'

export const WeatherResponse = z.object({
  latitude: z.number(),
  longitude: z.number(),
  elevation: z.number(),
  daily: z.object({
    sunrise: z.array(z.string()),
    sunset: z.array(z.string()),
    weather_code: z.array(z.number()),
    temperature_2m_max: z.array(z.number()),
    temperature_2m_min: z.array(z.number()),
    precipitation_probability_max: z.array(z.number().nullable()),
    time: z.array(z.string())
  }),
  hourly: z.object({
    temperature_2m: z.array(z.number()),
    precipitation_probability: z.array(z.number().nullable()),
    rain: z.array(z.number()),
    weather_code: z.array(z.number()),
    cloud_cover: z.array(z.number()),
    time: z.array(z.string())
  }),
  current: z.object({
    temperature_2m: z.number(),
    time: z.string(),
    weather_code: z.number()
  })
})

export type WeatherResponseType = z.infer<typeof WeatherResponse>

export const DetailedResponse = z.object({
  daily: z.object({
    time: z.array(z.string()),
    weather_code: z.array(z.number()),
    temperature_2m_max: z.array(z.number()),
    temperature_2m_min: z.array(z.number()),
    sunrise: z.array(z.string()),
    sunset: z.array(z.string()),
    daylight_duration: z.array(z.number()),
    moonrise: z.array(z.string().nullable()),
    moonset: z.array(z.string().nullable()),
    moon_phase: z.array(z.number()),
    precipitation_probability_max: z.array(z.number().nullable()),
    rain_sum: z.array(z.number()),
    wind_direction_10m_dominant: z.array(z.number()),
    visibility_mean: z.array(z.number()),
    cloud_cover_mean: z.array(z.number()),
    relative_humidity_2m_mean: z.array(z.number()),
    surface_pressure_mean: z.array(z.number()),
    wind_speed_10m_mean: z.array(z.number())
  })
})

export type DetailedResponseType = z.infer<typeof DetailedResponse>

/*
  "daily_units": {
    "time": "iso8601",
    "weather_code": "wmo code",
    "rain_sum": "mm",
    "temperature_2m_max": "°C",
    "temperature_2m_min": "°C",
    "daylight_duration": "s",
    "sunset": "iso8601",
    "sunrise": "iso8601",
    "moonrise": "iso8601",
    "moonset": "iso8601",
    "moon_phase": "fraction",
    "precipitation_probability_max": "%",
    "wind_direction_10m_dominant": "°",
    "visibility_mean": "m",
    "cloud_cover_mean": "%",
    "relative_humidity_2m_mean": "%",
    "surface_pressure_mean": "hPa",
    "wind_speed_10m_mean": "km/h"
  },
*/

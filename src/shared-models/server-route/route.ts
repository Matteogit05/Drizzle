import { Case, makeEnum } from '@technicated/ts-enums'
import { HttpRequest } from './http-request'
import { Signal } from '@angular/core'
import { httpResource } from '@angular/common/http'

/*
https://api.open-meteo.com/v1/forecast?latitude=${lat()}&longitude=${lon()}&daily=sunrise,sunset,weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&hourly=temperature_2m,precipitation_probability,rain,weather_code,cloud_cover&current=temperature_2m,weather_code&models=ecmwf_ifs&timezone=auto&forecast_days=15
*/

class RouteProto {
  print(this: Route): HttpRequest {
    const request = HttpRequest.new().appendingPathComponent('https://api.open-meteo.com')

    switch (this.case) {
      case 'getWeatherData':
        return request.appendingPathComponents('v1', 'forecast')
        .withQueryParams({
          latitude: this.p.lat.toString(),
          longitude: this.p.lon.toString(),
          daily: ['sunrise','sunset','weather_code','temperature_2m_max','temperature_2m_min','precipitation_probability_max'].join(','),
          hourly: ['temperature_2m', 'precipitation_probability', 'rain', 'weather_code', 'cloud_cover'].join(','),
          current: ['temperature_2m', 'weather_code'].join(','),
          models: 'ecmwf_ifs',
          timezone: 'auto',
          forecast_days: '15'
        })
      case 'getWeatherDetailData' : {
        const date = this.p.date()
        return request.appendingPathComponents('v1', 'forecast')
        .withQueryParams({
          latitude: this.p.lat().toString(),
          longitude: this.p.lon().toString(),
          daily: ['weather_code', 'daylight_duration', 'temperature_2m_max', 'rain_sum', 'temperature_2m_min', 'sunset', 'sunrise', 'moonset', 'moonrise', 'moon_phase', 'precipitation_probability_max', 'wind_direction_10m_dominant', 'visibility_mean', 'cloud_cover_mean', 'relative_humidity_2m_mean', 'surface_pressure_mean', 'wind_speed_10m_mean'].join(','),
          models: 'ecmwf_ifs',
          timezone: 'auto',
          end_date: this.p.date(),
          start_date: date
        })}
    }
  }
}

export type Route = RouteProto & (
  Case<'getWeatherData', {lat: number, lon: number}> | Case<'getWeatherDetailData', {lat: Signal<number>, lon: Signal<number>, date: Signal<string | null>}>
)

export const Route = makeEnum<Route>({ proto: RouteProto })

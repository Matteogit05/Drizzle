import { httpResource, HttpClient } from '@angular/common/http';
import { InputSignal, Service, Signal, inject } from '@angular/core';
import { DetailedResponse, DetailedResponseType, WeatherResponse, WeatherResponseType } from '../models/weather-model';
import { Observable } from 'rxjs';
import { ApiClient } from '@api-client';
import { Route } from '../../shared-models/server-route';

@Service()
export class WeatherService {
    private http = inject(HttpClient)
    private apiClient = inject(ApiClient)

    getDataObs(lat: number, lon: number) {
        return this.apiClient.decodedApiRequest(Route.getWeatherData({lat, lon}), WeatherResponse)
    }

    getDetailDataObs(lat: Signal<number>, lon: Signal<number>, date: Signal<string | null>): Observable<DetailedResponseType> {
      return this.apiClient.decodedApiRequest(Route.getWeatherDetailData({lat, lon, date}), DetailedResponse)
    }
}

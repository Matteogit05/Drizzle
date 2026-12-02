import { Component, input, signal, inject, computed, ElementRef, viewChild, WritableSignal } from '@angular/core'
import { WeatherService } from '../services/weather-service'
import { DailyGraph } from '../daily-graph/daily-graph'
import { Card } from '../card/card'
import { WeatherCodeMapper } from '../services/wc-mapper'
import { DatePipe } from '@angular/common';
import { z } from 'zod'

@Component({
  imports: [DailyGraph, Card, DatePipe],
  selector: 'app-weather-component',
  styleUrl: './weather-component.css',
  templateUrl: './weather-component.html',
})
export class WeatherComponent {
  lat = input.required<number>()
  lon = input.required<number>()
  index = signal(0)

  weatherCodeMapper = inject(WeatherCodeMapper)

  carousel = viewChild<ElementRef<HTMLDivElement>>('carouselContainer')
  canScrollUp = signal(false)
  canScrollDown = signal(true)

  weatherService = inject(WeatherService)
  response = this.weatherService.getData(this.lat, this.lon)

  actualLatitude = computed(() => this.response.value()!.latitude)
  actualLongitude = computed(() => this.response.value()!.longitude)
  altitude = computed(() => this.response.value()!.elevation)
  weatherCode = computed(() =>
    this.weatherCodeMapper.getWeatherCode(this.response.value()!.daily.weather_code[0]),
  )
  currentWeatherCode = computed(() =>
    this.weatherCodeMapper.getWeatherCode(this.response.value()!.current.weather_code),
  )
  currentTemperature = computed(() => this.response.value()!.current.temperature_2m)
  maxTemperature = computed(() => this.response.value()!.daily.temperature_2m_max)
  minTemperature = computed(() => this.response.value()!.daily.temperature_2m_min)
  precProb = computed(() => this.response.value()!.daily.precipitation_probability_max)
  sunrise = computed(() => this.response.value()!.daily.sunrise)
  sunset = computed(() => this.response.value()!.daily.sunset)
  currentTime = computed(() => this.response.value()!.current.time)
  date = computed(() => this.response.value()!.daily.time)

  days = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]

  receiveIndex(evt: number) {
    this.index.set(evt)
  }

  scrollCarousel(direction: number) {
    const container = this.carousel()?.nativeElement
    if (!container) return

    const cardElement = container.querySelector('app-card') as HTMLElement
    if (!cardElement) return

    const cardHeight = cardElement.offsetHeight
    const gap = 12
    const scrollAmount = (cardHeight + gap) * 3 * direction

    container.scrollBy({
      top: scrollAmount,
      behavior: 'smooth'
    })
  }

  checkScroll() {
    const container = this.carousel()?.nativeElement
    if (!container) return

    this.canScrollUp.set(container.scrollTop > 0)
    const maxScroll = container.scrollHeight - container.clientHeight
    this.canScrollDown.set(Math.ceil(container.scrollTop) < maxScroll)
  }
}

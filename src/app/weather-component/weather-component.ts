import { Component, input, signal, inject, computed, ElementRef, viewChild } from '@angular/core'
import { WeatherService } from '../services/weather-service'
import { DailyGraph } from '../daily-graph/daily-graph'
import { Card } from '../card/card'
import { WeatherCodeMapper } from '../services/wc-mapper'
import { DatePipe } from '@angular/common';
import { toObservable, toSignal } from '@angular/core/rxjs-interop'
import { combineLatest, startWith, switchMap } from 'rxjs'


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
  dataParsed = toSignal(combineLatest([
    toObservable(this.lat),
    toObservable(this.lon)
  ]).pipe(
    switchMap(([lat, lon]) => this.weatherService.getDataObs(lat, lon)),
    startWith(null)
  ))

  actualLatitude = computed(() => this.dataParsed()?.latitude)
  actualLongitude = computed(() => this.dataParsed()?.longitude)
  altitude = computed(() => this.dataParsed()?.elevation)
  weatherCode = computed(() => {
    const parsed = this.dataParsed()
    if (!parsed) return
    return this.weatherCodeMapper.getWeatherCode(parsed.daily.weather_code[0])
  })
  currentWeatherCode = computed(() => {
    const parsed = this.dataParsed()
    if (!parsed) return
    return this.weatherCodeMapper.getWeatherCode(parsed.current.weather_code)
  })
  currentTemperature = computed(() => this.dataParsed()?.current.temperature_2m)
  maxTemperature = computed(() => {
    const parsed = this.dataParsed()
    if (!parsed) return
    return parsed.daily.temperature_2m_max
  })
  minTemperature = computed(() => {
    const parsed = this.dataParsed()
    if (!parsed) return
    return parsed.daily.temperature_2m_min
  })
  precProb = computed(() => {
    const parsed = this.dataParsed()
    if (!parsed) return
    return parsed.daily.precipitation_probability_max
  })
  sunrise = computed(() => {
    const parsed = this.dataParsed()
    if (!parsed) return
    return parsed.daily.sunrise
  })
  sunset = computed(() => {
    const parsed = this.dataParsed()
    if (!parsed) return
    return parsed.daily.sunset
  })
  currentTime = computed(() => this.dataParsed()?.current.time)
  date = computed(() => this.dataParsed()?.daily.time)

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

    this.canScrollUp.set(container.scrollTop > 1)
    const maxScroll = container.scrollHeight - container.clientHeight
    this.canScrollDown.set(container.scrollTop < maxScroll - 2)
  }
}

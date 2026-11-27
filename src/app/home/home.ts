import { Component, signal, computed, inject } from '@angular/core';
import { StorageService } from '../services/storage-service';
import { WeatherComponent } from '../weather-component/weather-component';

@Component({
  imports: [WeatherComponent],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  protected readonly title = signal('Drizzle');
  sessionStorage = inject(StorageService)

  now: Date = new Date()

  la = computed(() => this.sessionStorage.coordinates().latitude)
  lo = computed(() => this.sessionStorage.coordinates().longitude)
}

import { HttpClient } from '@angular/common/http'
import { inject } from '@angular/core'
import { HttpErrorService } from '@services/http-error.service'
import { Route } from '@shared-models/server-route'
import { catchError, Observable, retry } from 'rxjs'
import { ApiClient, ApiRequestOptions, ApiResponseType } from './interface'

export class ApiClientLive extends ApiClient {
  private readonly httpClient = inject(HttpClient)
  private readonly httpErrorService = inject(HttpErrorService)

  override apiRequest(
    route: Route,
    responseType?: ApiResponseType,
    options?: ApiRequestOptions,
  ): Observable<unknown> {
    const httpRequest = route.print().toAngular()
    const context = { method: httpRequest.method, url: httpRequest.url }

    if (responseType === 'event-stream') {
      return eventStream(httpRequest.urlWithParams).pipe(
        retry({ count: 5, delay: 3000, resetOnSuccess: true }),
        catchError((error: unknown) => this.httpErrorService.handle(error, options, context)),
      )
    }

    return this.httpClient.request(httpRequest.method, httpRequest.url, {
      body: httpRequest.body,
      headers: httpRequest.headers,
      params: httpRequest.params,
      responseType: responseType ?? 'json',
    }).pipe(
      catchError((error: unknown) => this.httpErrorService.handle(error, options, context)),
    )
  }

  protected override handleDecodedApiError(error: Error, options?: ApiRequestOptions): Observable<never> {
    return this.httpErrorService.handle(error, options)
  }
}

function eventStream(url: string): Observable<unknown> {
  return new Observable((subscriber) => {
    const eventSource = new EventSource(url)

    eventSource.addEventListener('update', (event: MessageEvent<string>) => subscriber.next(JSON.parse(event.data)))
    eventSource.addEventListener('error', (error) => subscriber.error(error))
    eventSource.addEventListener('done', () => subscriber.complete())

    return () => eventSource.close()
  })
}

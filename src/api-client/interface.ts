import { Route } from '@shared-models/server-route'
import { CasePath } from '@technicated/ts-enums'
import { isEqual } from 'lodash-es'
import { catchError, map, Observable, throwError } from 'rxjs'
import * as z from 'zod'

// export const unit = Symbol('ApiClient unit value')
// export type Unit = typeof unit

export type ApiErrorHandling = 'global' | 'local'

export type ApiResponseType = 'json' | 'blob' | 'event-stream'

export interface ApiRequestOptions {
  errorHandling?: ApiErrorHandling
}

export abstract class ApiClient {
  constructor(public readonly debugRequests = false) {
    // empty
  }

  abstract apiRequest(route: Route, responseType?: ApiResponseType, options?: ApiRequestOptions): Observable<unknown>

  blobApiRequest(route: Route, options?: ApiRequestOptions): Observable<Blob> {
    return this.apiRequest(route, 'blob', options).pipe(
      map((value) => {
        if (value instanceof Blob) {
          return value
        } else {
          const type = (value === null)
            ? 'null'
            : (typeof value === 'object' ? value.constructor : typeof value)

          console.warn(`Value returned from blob API call was not a Blob but ${type}`)
          return new Blob()
        }
      }),
    )
  }

  decodedApiRequest<Remote, Local>(
    route: Route,
    schema: z.ZodType<Local, Remote>,
    options?: ApiRequestOptions,
  ): Observable<Local> {
    return this.decode(this.apiRequest(route, undefined, options), schema, options)
  }

  eventStreamApiRequest<Remote, Local>(
    route: Route,
    schema: z.ZodType<Local, Remote>,
    options?: ApiRequestOptions,
  ): Observable<Local> {
    return this.decode(this.apiRequest(route, 'event-stream', options), schema, options)
  }

  noContentApiRequest(route: Route, options?: ApiRequestOptions): Observable<null> {
    return this.apiRequest(route, undefined, options).pipe(
      map((response): null => {
        if (response !== null) {
          console.warn('Value returned from API call when using "noContentApiRequest"', response)
        }

        return null
      }),
    )
  }

  private decode<Remote, Local>(
    response: Observable<unknown>,
    schema: z.ZodType<Local, Remote>,
    options?: ApiRequestOptions,
  ): Observable<Local> {
    return response.pipe(
      map((data) => schema.parse(data)),
      catchError((error: unknown) => {
        if (error instanceof z.ZodError) {
          console.warn({ ...error })
          return this.handleDecodedApiError(error, options)
        }

        return throwError(() => error)
      }),
    )
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- il parametro serve alle sottoclassi che fanno override
  protected handleDecodedApiError(error: z.ZodError, _options?: ApiRequestOptions): Observable<never> {
    console.warn('Invalid API response', error)
    return throwError(() => error)
  }

  override(exact: Route, response: () => Observable<unknown>): void {
    const original = this.apiRequest.bind(this)

    this.apiRequest = (route: Route, responseType?: ApiResponseType, options?: ApiRequestOptions): Observable<unknown> => {
      if (isEqual(route, exact)) {
        return response()
      } else {
        return original(route, responseType, options)
      }
    }
  }

  overrideMatching<Value>(matcher: CasePath<Route, Value>, response: (value: Value) => Observable<unknown>): void {
    const original = this.apiRequest.bind(this)

    this.apiRequest = function apiRequest(
      route: Route,
      responseType?: ApiResponseType,
      options?: ApiRequestOptions,
    ): Observable<unknown> {
      const extractionResult = matcher.extract(route)

      if (extractionResult) {
        return response(extractionResult.value)
      } else {
        return original(route, responseType, options)
      }
    }
  }
}

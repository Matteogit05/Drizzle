import { HttpErrorResponse } from '@angular/common/http'
import { inject, Injectable } from '@angular/core'
import type { ApiRequestOptions } from '../api-client'
import { Observable, throwError } from 'rxjs'
import * as z from 'zod'
import { SnackbarService } from './snackbar.service'

export const HTTP_ERROR_MESSAGES = {
  network: 'Impossibile raggiungere il server. Controlla la connessione e riprova.',
  badRequest: 'La richiesta non è valida. Verifica i dati e riprova.',
  server: 'Il server non è al momento disponibile. Riprova più tardi.',
  fallback: 'Si è verificato un errore. Riprova più tardi.',
} as const

export interface HttpErrorContext {
  method?: string
  url?: string
}

@Injectable({ providedIn: 'root' })
export class HttpErrorService {
  private readonly snackbarService = inject(SnackbarService)

  handle(error: unknown, options?: ApiRequestOptions, context?: HttpErrorContext): Observable<never> {
    const status = error instanceof HttpErrorResponse ? error.status : undefined
    const zodIssues = error instanceof z.ZodError ? error.issues : undefined

    console.warn('HTTP request failed', {
      status,
      method: context?.method,
      url: this.safeUrl(context?.url),
      body: this.normalizedBody(error),
      zodIssues,
    })

    if (status !== 403 && options?.errorHandling !== 'local') {
      this.snackbarService.error(this.messageFor(status, error))
    }

    return throwError(() => error)
  }

  private messageFor(status: number | undefined, error: unknown): string {
    if (error instanceof z.ZodError) {
      return HTTP_ERROR_MESSAGES.server
    }

    if (status === 0) {
      return HTTP_ERROR_MESSAGES.network
    }

    if (status === 400) {
      return HTTP_ERROR_MESSAGES.badRequest
    }

    if (status !== undefined && status >= 500) {
      return HTTP_ERROR_MESSAGES.server
    }

    return HTTP_ERROR_MESSAGES.fallback
  }

  private normalizedBody(error: unknown): string {
    const body = error instanceof HttpErrorResponse ? error.error : error

    if (body === null || body === undefined) {
      return 'empty'
    }

    if (Array.isArray(body)) {
      return 'array'
    }

    return typeof body
  }

  private safeUrl(url: string | undefined): string | undefined {
    if (!url) {
      return undefined
    }

    try {
      return new URL(url, 'http://localhost').pathname
    } catch {
      return undefined
    }
  }
}

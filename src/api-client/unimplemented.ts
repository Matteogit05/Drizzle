import { Observable } from 'rxjs'
import { ApiClient } from './interface'

function unimplemented(
  clazz: new(...args: never[]) => unknown,
  method: (...args: never[]) => unknown,
): never {
  throw new Error(`${clazz.name}.${method.name}`)
}

export class UnimplementedApiClient extends ApiClient {
  override apiRequest(): Observable<object> {
    unimplemented(UnimplementedApiClient, this.apiRequest)
  }
}

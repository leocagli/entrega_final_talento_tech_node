// Error con código HTTP, para que el middleware de errores sepa qué responder
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

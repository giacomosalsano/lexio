export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly detail?: string;
  suggestion?: string;

  constructor(statusCode: number, message: string, code: string, detail?: string) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.detail = detail;
  }
}

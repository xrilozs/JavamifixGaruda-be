import { Request, Response as ExpressResponse, NextFunction } from 'express';

// Express types - Digunakan di controllers dan BasicResponse
export interface CustomRequest extends Request {
  user?: any;
  client?: any;
}

export interface CustomResponse extends ExpressResponse {}

export type CustomNextFunction = NextFunction;

export class Response {
  private code: number;
  private message: string;
  private data: any;

  constructor(code: number, message: string, data: any) {
    this.code = code;
    this.message = message;
    this.data = data;
  }

  setResponse(res: CustomResponse): void {
    res.status(this.code);
    res.json({
      code: this.code,
      message: this.message,
      data: this.data,
    });
  }
} 
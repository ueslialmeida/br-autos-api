export class AppError extends Error {
  public readonly message: string;
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = new.target.name;
    this.message = message;
    this.statusCode = statusCode;

    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace?.(this, new.target);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Recurso não encontrado') {
    super(message, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Conflito com recurso existente') {
    super(message, 409);
  }
}

export class LoginError extends AppError {
  constructor(message = 'Credenciais inválidas') {
    super(message, 401);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Token não fornecido') {
    super(message, 401);
  }
}

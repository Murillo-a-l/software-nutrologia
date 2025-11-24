import type { Request, Response, NextFunction } from 'express';
import { verifyToken, type UserPayload } from '../services/authService.js';

// ============================================================================
// TIPOS ESTENDIDOS
// ============================================================================

// Estende o Request do Express para incluir o usuário autenticado
declare global {
  namespace Express {
    interface Request {
      user?: UserPayload;
    }
  }
}

// ============================================================================
// MIDDLEWARE DE AUTENTICAÇÃO
// ============================================================================

/**
 * Middleware que verifica se o usuário está autenticado
 * Extrai o token do header Authorization: Bearer <token>
 */
export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({
      error: 'Token de autenticação não fornecido',
      code: 'NO_TOKEN'
    });
    return;
  }

  const parts = authHeader.split(' ');

  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    res.status(401).json({
      error: 'Formato de token inválido. Use: Bearer <token>',
      code: 'INVALID_FORMAT'
    });
    return;
  }

  const token = parts[1];

  if (!token) {
    res.status(401).json({
      error: 'Token não fornecido',
      code: 'NO_TOKEN'
    });
    return;
  }

  const user = verifyToken(token);

  if (!user) {
    res.status(401).json({
      error: 'Token inválido ou expirado',
      code: 'INVALID_TOKEN'
    });
    return;
  }

  req.user = user;
  next();
}

/**
 * Middleware opcional de autenticação
 * Não bloqueia a requisição se não houver token, mas popula req.user se houver
 */
export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (authHeader) {
    const parts = authHeader.split(' ');
    if (parts.length === 2 && parts[0] === 'Bearer' && parts[1]) {
      const user = verifyToken(parts[1]);
      if (user) {
        req.user = user;
      }
    }
  }

  next();
}

/**
 * Middleware que verifica se o usuário tem uma role específica
 * Deve ser usado após o middleware authenticate
 */
export function authorize(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'Usuário não autenticado',
        code: 'NOT_AUTHENTICATED'
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        error: 'Acesso não autorizado',
        code: 'FORBIDDEN',
        requiredRoles: allowedRoles,
        userRole: req.user.role
      });
      return;
    }

    next();
  };
}

/**
 * Middleware que verifica se o usuário é admin
 */
export function adminOnly(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({
      error: 'Usuário não autenticado',
      code: 'NOT_AUTHENTICATED'
    });
    return;
  }

  if (req.user.role !== 'ADMIN') {
    res.status(403).json({
      error: 'Acesso restrito a administradores',
      code: 'ADMIN_ONLY'
    });
    return;
  }

  next();
}

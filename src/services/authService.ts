import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from './prisma.js';

// ============================================================================
// TIPOS
// ============================================================================

export interface UserPayload {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  role?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResult {
  success: boolean;
  message?: string;
  token?: string;
  user?: UserPayload;
}

// ============================================================================
// CONFIGURAÇÃO
// ============================================================================

const JWT_SECRET = process.env.JWT_SECRET || 'nutro-secret-key-change-in-production';
const JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN ?? '7d';
const SALT_ROUNDS = 10;

// ============================================================================
// ARMAZENAMENTO EM MEMÓRIA (fallback quando Prisma não está disponível)
// ============================================================================

interface UserData {
  id: string;
  email: string;
  password: string;
  name: string;
  role: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const usersMemory: Map<string, UserData> = new Map();

function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// ============================================================================
// FUNÇÕES DE AUTENTICAÇÃO
// ============================================================================

/**
 * Registra um novo usuário
 */
export async function register(data: RegisterData): Promise<AuthResult> {
  try {
    // Verifica se email já existe
    const existingUser = await findUserByEmail(data.email);
    if (existingUser) {
      return {
        success: false,
        message: 'Este email já está cadastrado'
      };
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);

    // Cria o usuário
    const user = await createUser({
      email: data.email.toLowerCase().trim(),
      password: hashedPassword,
      name: data.name.trim(),
      role: data.role || 'NUTRICIONISTA'
    });

    // Gera token
    const token = generateToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    });

    return {
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    };
  } catch (error) {
    console.error('Erro ao registrar usuário:', error);
    return {
      success: false,
      message: 'Erro ao criar conta. Tente novamente.'
    };
  }
}

/**
 * Realiza login do usuário
 */
export async function login(data: LoginData): Promise<AuthResult> {
  try {
    const user = await findUserByEmail(data.email.toLowerCase().trim());

    if (!user) {
      return {
        success: false,
        message: 'Email ou senha incorretos'
      };
    }

    if (!user.isActive) {
      return {
        success: false,
        message: 'Conta desativada. Entre em contato com o administrador.'
      };
    }

    const passwordValid = await bcrypt.compare(data.password, user.password);

    if (!passwordValid) {
      return {
        success: false,
        message: 'Email ou senha incorretos'
      };
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    });

    return {
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    };
  } catch (error) {
    console.error('Erro ao fazer login:', error);
    return {
      success: false,
      message: 'Erro ao fazer login. Tente novamente.'
    };
  }
}

/**
 * Verifica e decodifica um token JWT
 */
export function verifyToken(token: string): UserPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as UserPayload;
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Gera um novo token JWT
 */
function generateToken(payload: UserPayload): string {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as any);
}

/**
 * Busca usuário por email
 */
async function findUserByEmail(email: string): Promise<UserData | null> {
  // Tenta usar Prisma se disponível
  if ('user' in prisma) {
    try {
      const prismaUser = prisma as unknown as {
        user: {
          findUnique: (args: { where: { email: string } }) => Promise<UserData | null>
        }
      };
      return await prismaUser.user.findUnique({ where: { email } });
    } catch {
      // Fallback para memória
    }
  }

  // Fallback: busca na memória
  for (const user of usersMemory.values()) {
    if (user.email === email) {
      return user;
    }
  }
  return null;
}

/**
 * Cria um novo usuário
 */
async function createUser(data: {
  email: string;
  password: string;
  name: string;
  role: string;
}): Promise<UserData> {
  // Tenta usar Prisma se disponível
  if ('user' in prisma) {
    try {
      const prismaUser = prisma as unknown as {
        user: {
          create: (args: { data: typeof data }) => Promise<UserData>
        }
      };
      return await prismaUser.user.create({ data });
    } catch {
      // Fallback para memória
    }
  }

  // Fallback: salva na memória
  const user: UserData = {
    id: generateId(),
    email: data.email,
    password: data.password,
    name: data.name,
    role: data.role,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  usersMemory.set(user.id, user);
  return user;
}

/**
 * Busca usuário por ID
 */
export async function findUserById(id: string): Promise<UserPayload | null> {
  // Tenta usar Prisma se disponível
  if ('user' in prisma) {
    try {
      const prismaUser = prisma as unknown as {
        user: {
          findUnique: (args: { where: { id: string } }) => Promise<UserData | null>
        }
      };
      const user = await prismaUser.user.findUnique({ where: { id } });
      if (user) {
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        };
      }
      return null;
    } catch {
      // Fallback para memória
    }
  }

  // Fallback: busca na memória
  const user = usersMemory.get(id);
  if (user) {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    };
  }
  return null;
}

/**
 * Atualiza senha do usuário
 */
export async function changePassword(userId: string, currentPassword: string, newPassword: string): Promise<AuthResult> {
  try {
    // Busca usuário
    let user: UserData | null = null;

    if ('user' in prisma) {
      try {
        const prismaUser = prisma as unknown as {
          user: {
            findUnique: (args: { where: { id: string } }) => Promise<UserData | null>
          }
        };
        user = await prismaUser.user.findUnique({ where: { id: userId } });
      } catch {
        // Fallback para memória
      }
    }

    if (!user) {
      user = usersMemory.get(userId) || null;
    }

    if (!user) {
      return { success: false, message: 'Usuário não encontrado' };
    }

    // Verifica senha atual
    const passwordValid = await bcrypt.compare(currentPassword, user.password);
    if (!passwordValid) {
      return { success: false, message: 'Senha atual incorreta' };
    }

    // Hash da nova senha
    const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

    // Atualiza senha
    if ('user' in prisma) {
      try {
        const prismaUser = prisma as unknown as {
          user: {
            update: (args: { where: { id: string }, data: { password: string } }) => Promise<UserData>
          }
        };
        await prismaUser.user.update({
          where: { id: userId },
          data: { password: hashedPassword }
        });
      } catch {
        // Fallback para memória
        const memUser = usersMemory.get(userId);
        if (memUser) {
          memUser.password = hashedPassword;
          memUser.updatedAt = new Date();
        }
      }
    } else {
      const memUser = usersMemory.get(userId);
      if (memUser) {
        memUser.password = hashedPassword;
        memUser.updatedAt = new Date();
      }
    }

    return { success: true, message: 'Senha alterada com sucesso' };
  } catch (error) {
    console.error('Erro ao alterar senha:', error);
    return { success: false, message: 'Erro ao alterar senha' };
  }
}

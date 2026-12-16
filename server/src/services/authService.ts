// Lógica de negocio de autenticación — sin conocimiento de Express (ARCHITECTURE.md §1)
import { userRepository } from "../repositories/userRepository";
import { refreshTokenRepository } from "../repositories/refreshTokenRepository";
import { hashPassword, comparePassword } from "../utils/password";
import { signAccessToken } from "../utils/jwt";
import { generateRefreshToken, hashRefreshToken } from "../utils/refreshToken";
import { AppError } from "../utils/AppError";
import { env } from "../config/env";

const REFRESH_TOKEN_TTL_DAYS = 30;

// Hash bcrypt válido (costo 12) de una cadena aleatoria: al hacer login con un
// email inexistente comparamos contra este hash para que la respuesta tarde lo
// mismo que con una cuenta real (sin esto, el tiempo revela si el email existe).
const DUMMY_PASSWORD_HASH = "$2b$12$qTKiRhn84EJkavYEc/aukej43WMzmSa65SxPhiqrxkzp7v1W04iQG";

function refreshExpiryDate(): Date {
  const d = new Date();
  d.setDate(d.getDate() + REFRESH_TOKEN_TTL_DAYS);
  return d;
}

async function issueTokens(user: { id: string; role: "student" | "admin" }) {
  const accessToken = signAccessToken({ sub: user.id, role: user.role });
  const rawRefreshToken = generateRefreshToken();
  await refreshTokenRepository.create({
    userId: user.id,
    tokenHash: hashRefreshToken(rawRefreshToken),
    expiresAt: refreshExpiryDate(),
  });
  return { accessToken, rawRefreshToken };
}

export const authService = {
  async register(email: string, username: string, password: string) {
    const existing = await userRepository.findByEmailOrUsername(email, username);
    if (existing) {
      throw new AppError(409, "EMAIL_TAKEN", "El email o nombre de usuario ya está en uso.");
    }
    const passwordHash = await hashPassword(password);
    const user = await userRepository.create({ email, username, passwordHash });
    const tokens = await issueTokens({ id: user.id, role: user.role as "student" | "admin" });
    return { user, ...tokens };
  },

  async login(email: string, password: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      await comparePassword(password, DUMMY_PASSWORD_HASH); // mismo costo que una cuenta real
      throw new AppError(401, "INVALID_CREDENTIALS", "Email o contraseña incorrectos.");
    }

    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) throw new AppError(401, "INVALID_CREDENTIALS", "Email o contraseña incorrectos.");

    const tokens = await issueTokens({ id: user.id, role: user.role as "student" | "admin" });
    return { user, ...tokens };
  },

  // Rotación con detección de reuso — DATABASE_ADDENDUM_v1.1.md §3
  async refresh(rawToken: string) {
    const tokenHash = hashRefreshToken(rawToken);
    const stored = await refreshTokenRepository.findByHash(tokenHash);

    if (!stored) throw new AppError(401, "TOKEN_INVALID", "Refresh token inválido.");

    if (stored.revokedAt) {
      // Posible robo: se está reusando un token ya rotado. Revocar todo el user.
      await refreshTokenRepository.revokeAllForUser(stored.userId);
      throw new AppError(401, "TOKEN_INVALID", "Refresh token inválido. Todas las sesiones fueron cerradas.");
    }

    if (stored.expiresAt < new Date()) {
      throw new AppError(401, "TOKEN_EXPIRED", "El refresh token ha expirado.");
    }

    await refreshTokenRepository.revoke(stored.id);

    const user = await userRepository.findById(stored.userId);
    if (!user) throw new AppError(401, "TOKEN_INVALID", "Usuario no encontrado.");

    return issueTokens({ id: user.id, role: user.role as "student" | "admin" });
  },

  async logout(rawToken: string) {
    const tokenHash = hashRefreshToken(rawToken);
    const stored = await refreshTokenRepository.findByHash(tokenHash);
    if (stored && !stored.revokedAt) {
      await refreshTokenRepository.revoke(stored.id);
    }
  },
};

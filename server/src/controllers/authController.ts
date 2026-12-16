import { RequestHandler } from "express";
import { authService } from "../services/authService";

// Secure solo si la petición llegó por HTTPS (req.secure respeta TRUST_PROXY):
// en la LAN de la Pi el acceso es HTTP y un cookie Secure el navegador ni lo guardaría
// (la sesión se caería al expirar el access token). Con TLS delante, pasa a Secure solo.
function refreshCookieOpts(req: import("express").Request) {
  return {
    httpOnly: true,
    secure: req.secure,
    sameSite: "strict" as const,
    path: "/",
  };
}
const REFRESH_COOKIE_MAX_AGE = 30 * 24 * 60 * 60 * 1000;

export const register: RequestHandler = async (req, res, next) => {
  try {
    const { email, username, password } = req.body;
    const { user, accessToken, rawRefreshToken } = await authService.register(email, username, password);
    res.cookie("refresh_token", rawRefreshToken, { ...refreshCookieOpts(req), maxAge: REFRESH_COOKIE_MAX_AGE });
    res.status(201).json({ user: { id: user.id, email: user.email, username: user.username }, accessToken });
  } catch (err) {
    next(err);
  }
};

export const login: RequestHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, accessToken, rawRefreshToken } = await authService.login(email, password);
    res.cookie("refresh_token", rawRefreshToken, { ...refreshCookieOpts(req), maxAge: REFRESH_COOKIE_MAX_AGE });
    res.json({ user: { id: user.id, email: user.email, username: user.username }, accessToken });
  } catch (err) {
    next(err);
  }
};

export const refresh: RequestHandler = async (req, res, next) => {
  try {
    const rawToken = req.cookies?.refresh_token;
    if (!rawToken) {
      return res.status(401).json({ error: { code: "TOKEN_INVALID", message: "No hay refresh token." } });
    }
    const { accessToken, rawRefreshToken } = await authService.refresh(rawToken);
    res.cookie("refresh_token", rawRefreshToken, { ...refreshCookieOpts(req), maxAge: REFRESH_COOKIE_MAX_AGE });
    res.json({ accessToken });
  } catch (err) {
    next(err);
  }
};

export const logout: RequestHandler = async (req, res, next) => {
  try {
    const rawToken = req.cookies?.refresh_token;
    if (rawToken) await authService.logout(rawToken);
    // Mismos atributos de path/sameSite/secure: sin ellos el navegador no borra la cookie.
    res.clearCookie("refresh_token", refreshCookieOpts(req));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

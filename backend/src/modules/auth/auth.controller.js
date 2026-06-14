const authService = require('./auth.service');
const auditService = require('../audit/audit.service');
const { UnauthorizedError } = require('../../utils/errors');

/**
 * POST /api/v1/auth/login
 * Login admin dengan email dan password.
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // Cari user
    const user = authService.findUserByEmail(email);
    if (!user) {
      // Audit: login gagal
      auditService.logAudit({
        userId: null,
        action: 'AUTH_LOGIN_FAILED',
        ip: req.ip,
        userAgent: req.get('user-agent'),
        metadata: { email, reason: 'User not found' },
      });
      throw new UnauthorizedError('Email atau password salah');
    }

    // Verifikasi password
    const valid = await authService.verifyPassword(password, user.password_hash);
    if (!valid) {
      // Audit: login gagal
      auditService.logAudit({
        userId: user.id,
        action: 'AUTH_LOGIN_FAILED',
        ip: req.ip,
        userAgent: req.get('user-agent'),
        metadata: { email, reason: 'Invalid password' },
      });
      throw new UnauthorizedError('Email atau password salah');
    }

    // Generate tokens
    const { accessToken, refreshToken } = authService.generateTokens(user);

    // Simpan refresh token
    authService.storeRefreshToken(user.id, refreshToken);

    // Audit: login sukses
    auditService.logAudit({
      userId: user.id,
      action: 'AUTH_LOGIN_SUCCESS',
      ip: req.ip,
      userAgent: req.get('user-agent'),
      metadata: { email },
    });

    res.json({
      success: true,
      message: 'Login berhasil',
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/auth/logout
 * Logout - revoke refresh token.
 */
function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      authService.revokeRefreshToken(refreshToken);
    }

    res.json({
      success: true,
      message: 'Logout berhasil',
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/auth/me
 * Dapatkan info user yang sedang login.
 */
function me(req, res, next) {
  try {
    const user = authService.findUserById(req.user.id);
    if (!user) {
      throw new UnauthorizedError('User tidak ditemukan');
    }

    res.json({
      success: true,
      message: 'OK',
      data: user,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  login,
  logout,
  me,
};

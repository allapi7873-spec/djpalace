import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const JWT_SECRET = process.env.JWT_SECRET || 'rs_homestay_secret_fallback_key';

export function hashPassword(password) {
  return bcrypt.hashSync(password, 10);
}

export function comparePassword(password, hash) {
  return bcrypt.compareSync(password, hash);
}

export function signToken(payload) {
  const secret = process.env.JWT_SECRET || 'rs_homestay_super_secret_jwt_key_2026_luxury_secure';
  const cleanPayload = typeof payload === 'object' && payload !== null ? { ...payload } : { data: payload };
  delete cleanPayload.iat;
  delete cleanPayload.exp;
  return jwt.sign(cleanPayload, secret, { expiresIn: '30d' });
}

export function verifyToken(token) {
  try {
    const secret = process.env.JWT_SECRET || 'rs_homestay_super_secret_jwt_key_2026_luxury_secure';
    return jwt.verify(token, secret);
  } catch (err) {
    try {
      // Fallback verification with alternate secret
      return jwt.verify(token, 'rs_homestay_secret_fallback_key');
    } catch (e) {
      return null;
    }
  }
}

export function getUserFromRequest(req) {
  try {
    // 1. NextRequest cookie API
    if (req.cookies && typeof req.cookies.get === 'function') {
      const cookieVal = req.cookies.get('rs_auth_token')?.value;
      if (cookieVal) {
        const verified = verifyToken(cookieVal);
        if (verified) return verified;
      }
    }

    // 2. Cookie header fallback
    const cookieHeader = (req.headers && typeof req.headers.get === 'function') ? (req.headers.get('cookie') || '') : '';
    if (cookieHeader) {
      const cookies = Object.fromEntries(
        cookieHeader.split(';').map((c) => {
          const [k, ...v] = c.trim().split('=');
          return [k, decodeURIComponent(v.join('='))];
        })
      );

      const token = cookies['rs_auth_token'];
      if (token) {
        const verified = verifyToken(token);
        if (verified) return verified;
      }
    }

    // 3. Authorization Bearer header fallback
    const authHeader = (req.headers && typeof req.headers.get === 'function') ? (req.headers.get('authorization') || '') : '';
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const bearerToken = authHeader.substring(7).trim();
      const verified = verifyToken(bearerToken);
      if (verified) return verified;
    }

    return null;
  } catch (e) {
    console.error('getUserFromRequest error:', e);
    return null;
  }
}

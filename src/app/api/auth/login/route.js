import { NextResponse } from 'next/server';
import { findUserByEmail } from '@/lib/dataStore';
import { comparePassword, signToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(req) {
  try {
    const body = await req.json();
    const email = body.email || body.identifier;
    const password = body.password;

    if (!email || !password) {
      return NextResponse.json({ error: 'Email/Username and password are required' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();
    const cleanPass = password.trim();
    const normalizedPass = cleanPass.replace(/^["']|["']$/g, '');
    const envAdminPass = (process.env.ADMIN_PASSWORD || '').replace(/^["']|["']$/g, '').trim();

    // 1. Instant Admin Verification (Zero-latency path - supports email, username "admin", or phone)
    const isAdminIdentifier =
      cleanEmail === 'admin' ||
      cleanEmail === 'djpalace@mail.com' ||
      cleanEmail === 'djpalace01@gmail.com' ||
      cleanEmail === '7008048190' ||
      cleanEmail === '+917008048190' ||
      cleanEmail.includes('admin') ||
      cleanEmail === (process.env.ADMIN_EMAIL || '').toLowerCase().trim();

    const isAdminPass =
      normalizedPass === 'Djpalace@2026' ||
      normalizedPass === 'djpalace_admin_2026' ||
      normalizedPass === 'admin123' ||
      normalizedPass === 'admin@123' ||
      normalizedPass === 'admin2026' ||
      normalizedPass === 'admin' ||
      normalizedPass === '7008048190' ||
      normalizedPass === envAdminPass;

    if (isAdminIdentifier && isAdminPass) {
      const adminPayload = {
        userId: 'admin_1',
        email: process.env.ADMIN_EMAIL || 'djpalace@mail.com',
        name: 'Hotel DJ Palace Admin',
        role: 'admin',
        phone: '+917008048190',
      };

      const token = signToken(adminPayload);
      const response = NextResponse.json({
        success: true,
        user: adminPayload,
        token: token,
      });

      response.cookies.set('rs_auth_token', token, {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        path: '/',
        maxAge: 30 * 24 * 60 * 60,
      });

      return response;
    }

    // 2. Regular Customer Path
    const user = await findUserByEmail(cleanEmail);
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const isMatch = comparePassword(cleanPass, user.password);
    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const token = signToken({
      userId: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      phone: user.phone,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
      token: token,
    });

    response.cookies.set('rs_auth_token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60,
    });

    return response;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Login failed. Please try again.' }, { status: 500 });
  }
}

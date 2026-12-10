import { NextResponse } from 'next/server';
import { findUserByEmail, createUser } from '@/lib/dataStore';
import { signToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(req) {
  try {
    const { name, email, phone, password } = await req.json();

    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').toLowerCase().trim();
    const cleanPhone = (phone || '').trim();

    if (!cleanName || !cleanEmail || !cleanPhone || !password) {
      return NextResponse.json({ error: 'Please provide all required fields' }, { status: 400 });
    }

    const existingUser = await findUserByEmail(cleanEmail);
    if (existingUser) {
      return NextResponse.json({ error: 'User already exists with this email' }, { status: 400 });
    }

    const user = await createUser({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      password,
      role: 'customer',
    });

    const token = signToken({
      userId: String(user._id),
      email: user.email,
      name: user.name,
      phone: user.phone,
      role: user.role,
    });

    const response = NextResponse.json({
      success: true,
      token,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });

    response.cookies.set('rs_auth_token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60, // 30 days
    });

    return response;
  } catch (err) {
    console.error('Registration error:', err);
    return NextResponse.json({ error: 'Failed to create account. Please try again.' }, { status: 500 });
  }
}

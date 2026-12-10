import { NextResponse } from 'next/server';
import { getUserFromRequest, signToken } from '@/lib/auth';
import { findUserByEmail } from '@/lib/dataStore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req) {
  try {
    const session = getUserFromRequest(req);
    if (!session) {
      return NextResponse.json({ user: null });
    }

    // For customers, fetch live DB user so registered phone & name are always 100% accurate
    if (session.role !== 'admin' && session.email) {
      try {
        const dbUser = await findUserByEmail(session.email);
        if (dbUser) {
          const customerObj = {
            id: String(dbUser._id),
            userId: String(dbUser._id),
            name: dbUser.name || session.name || 'Guest',
            email: dbUser.email,
            phone: dbUser.phone || session.phone || '',
            role: dbUser.role || 'customer',
          };
          const freshToken = signToken(customerObj);
          return NextResponse.json({ user: customerObj, token: freshToken });
        }
      } catch (e) {
        // Fallback to session claims if DB read temporarily fails
      }
    }

    const userObj = {
      id: session.userId || session.id || 'admin_1',
      userId: session.userId || session.id || 'admin_1',
      name: session.name || (session.role === 'admin' ? 'Hotel DJ Palace Admin' : 'Guest'),
      email: session.email,
      phone:
        session.phone ||
        (session.role === 'admin' ? '+917008048190' : ''),
      role: session.role || 'customer',
    };

    const token = signToken(userObj);

    return NextResponse.json({
      user: userObj,
      token,
    });
  } catch (err) {
    console.error('/api/auth/me error:', err);
    return NextResponse.json({ user: null });
  }
}

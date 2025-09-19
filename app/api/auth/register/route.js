import dbConnect from '../../lib/dbConnect';
import User from '../../models/UserModel';
import Tenant from '../../models/TenantModel';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';

export async function POST(req) {
  await dbConnect();
  const { name, email, password, tenantSlug } = await req.json();

  if (!name || !email || !password) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  // Find tenant by slug, or default to first tenant if not provided
  let tenant;
  if (tenantSlug) {
    tenant = await Tenant.findOne({ slug: tenantSlug });
  } else {
    tenant = await Tenant.findOne();
  }
  if (!tenant) {
    return NextResponse.json({ error: 'Tenant not found' }, { status: 400 });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    email,
    password: hashedPassword,
    role: 'MEMBER',
    tenant: tenant._id,
  });

  return NextResponse.json({ message: 'User registered', user: { email: user.email } }, { status: 201 });
}

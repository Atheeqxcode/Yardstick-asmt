import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/dbConnect';
import Tenant from '../../../models/TenantModel';

export async function POST(req) {
  await dbConnect();
  const role = req.headers.get('X-User-Role');
  const tenantId = req.headers.get('X-Tenant-Id');

  if (role !== 'ADMIN') {
    return new NextResponse(
      JSON.stringify({ error: 'Forbidden' }),
      {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  await Tenant.findByIdAndUpdate(tenantId, { plan: 'PRO' });

  return NextResponse.json({ message: 'Subscription upgraded successfully' });
}
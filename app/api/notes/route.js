import { NextResponse } from 'next/server';
import dbConnect from '../lib/dbConnect';
import Note from '../models/NoteModel';
import Tenant from '../models/TenantModel';


export async function GET(req) {
  try {
    await dbConnect();
    let tenantId = req.headers.get('X-Tenant-Id');
    if (!tenantId) {
      return NextResponse.json({ error: 'Missing X-Tenant-Id header' }, { status: 400 });
    }
    // Validate tenantId as a 24-char hex string (MongoDB ObjectId)
    if (!/^[a-fA-F0-9]{24}$/.test(tenantId)) {
      return NextResponse.json({ error: 'Invalid tenantId format' }, { status: 400 });
    }
    const notes = await Note.find({ tenant: tenantId });
    return NextResponse.json(notes);
  } catch (err) {
    console.error('GET /api/notes error:', err);
    return NextResponse.json({ error: 'Internal Server Error', details: err.message }, { status: 500 });
  }
}


export async function POST(req) {
  try {
    await dbConnect();
    let tenantId = req.headers.get('X-Tenant-Id');
    if (!tenantId) {
      return NextResponse.json({ error: 'Missing X-Tenant-Id header' }, { status: 400 });
    }
    // Validate tenantId as a 24-char hex string (MongoDB ObjectId)
    if (!/^[a-fA-F0-9]{24}$/.test(tenantId)) {
      return NextResponse.json({ error: 'Invalid tenantId format' }, { status: 400 });
    }
    const { content } = await req.json();
    if (!content) {
      return NextResponse.json({ error: 'Missing note content' }, { status: 400 });
    }
    const tenant = await Tenant.findById(tenantId);
    if (!tenant) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });
    }
    const noteCount = await Note.countDocuments({ tenant: tenantId });
    if (tenant.plan === 'FREE' && noteCount >= 3) {
      return new NextResponse(
        JSON.stringify({ error: 'Free plan limit reached' }),
        {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
    const note = await Note.create({ content, tenant: tenantId });
    return new NextResponse(JSON.stringify(note), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('POST /api/notes error:', err);
    return NextResponse.json({ error: 'Internal Server Error', details: err.message }, { status: 500 });
  }
}
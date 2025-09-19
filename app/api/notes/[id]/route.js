import { NextResponse } from 'next/server';
import dbConnect from '../../lib/dbConnect';
import Note from '../../models/NoteModel';

export async function GET(req, { params }) {
  await dbConnect();
  const tenantId = req.headers.get('X-Tenant-Id');
  const note = await Note.findOne({ _id: params.id, tenant: tenantId });
  if (!note) {
    return new NextResponse(JSON.stringify({ error: 'Note not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return NextResponse.json(note);
}

export async function PUT(req, { params }) {
  await dbConnect();
  const tenantId = req.headers.get('X-Tenant-Id');
  const { content } = await req.json();
  const note = await Note.findOneAndUpdate(
    { _id: params.id, tenant: tenantId },
    { content },
    { new: true }
  );
  if (!note) {
    return new NextResponse(JSON.stringify({ error: 'Note not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return NextResponse.json(note);
}

export async function DELETE(req, { params }) {
  await dbConnect();
  const tenantId = req.headers.get('X-Tenant-Id');
  const note = await Note.findOneAndDelete({ _id: params.id, tenant: tenantId });
  if (!note) {
    return new NextResponse(JSON.stringify({ error: 'Note not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return new NextResponse(null, { status: 204 });
}
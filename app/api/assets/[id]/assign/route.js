import { NextResponse } from 'next/server';
import { assignAsset } from '@/lib/db';

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    if (!body.fullName || !body.designation || !body.department || !body.phoneNumber || !body.email) {
      return NextResponse.json(
        { success: false, error: 'All fields are required to assign the asset.' },
        { status: 400 }
      );
    }

    await assignAsset(id, {
      fullName: body.fullName,
      designation: body.designation,
      department: body.department,
      phoneNumber: body.phoneNumber,
      email: body.email,
      assignedDate: body.assignedDate || new Date().toISOString().split('T')[0],
    });

    return NextResponse.json({ success: true, message: `Asset ${id} assigned successfully.` });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

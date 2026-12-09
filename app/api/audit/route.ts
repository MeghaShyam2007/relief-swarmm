import { NextResponse } from 'next/server';
import { appendAudit, readAudit, verifyAudit } from '@/lib/audit/chain';
export const dynamic = 'force-dynamic';
export async function GET() { if (!readAudit().length) appendAudit('ReliefSwarm demo initialized'); return NextResponse.json({ entries: readAudit(), integrity: verifyAudit() }); }

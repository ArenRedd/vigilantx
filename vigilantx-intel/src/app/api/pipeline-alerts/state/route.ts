import { NextResponse } from 'next/server';
import { getPipelineAlerts } from '@/lib/pipelineAlerts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** CORS is permissive — one snapshot serves the /intel map and the Command
 *  Dashboard's compact map (a different origin outside the compose stack). */
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Cache-Control': 'no-store, no-cache, must-revalidate',
};

export async function GET() {
  return NextResponse.json(getPipelineAlerts(), { headers: { ...CORS } });
}
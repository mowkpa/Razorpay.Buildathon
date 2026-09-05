import { NextResponse } from 'next/server';
import { aiDiagnosticsEngine } from '@/lib/ai-diagnostics';
import { TransactionRecord } from '@/lib/types';

export async function POST(req: Request) {
  try {
    const tx: TransactionRecord = await req.json();
    if (!tx || !tx.originalFailureCode) {
      return NextResponse.json(
        { success: false, error: 'Invalid transaction record' },
        { status: 400 }
      );
    }

    const diagnosis = aiDiagnosticsEngine.diagnose(tx);
    return NextResponse.json({
      success: true,
      diagnosis,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || 'Diagnostic failed' },
      { status: 500 }
    );
  }
}

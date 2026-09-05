import { NextResponse } from 'next/server';
import { INITIAL_55_TRANSACTIONS } from '@/lib/mock-batch-data';
import { recoveryOrchestrator, DEFAULT_GUARDRAILS } from '@/lib/recovery-engine';
import { GuardrailConfig, TransactionRecord } from '@/lib/types';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const records: TransactionRecord[] = body.records || INITIAL_55_TRANSACTIONS;
    const guardrails: GuardrailConfig = body.guardrails || DEFAULT_GUARDRAILS;

    const result = await recoveryOrchestrator.processBatch(records, guardrails);

    return NextResponse.json({
      success: true,
      summary: result.summary,
      records: result.processedRecords,
    });
  } catch (error: any) {
    console.error('Batch recovery API error:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to execute batch' },
      { status: 500 }
    );
  }
}

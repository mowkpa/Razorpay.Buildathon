import { NextResponse } from 'next/server';
import { razorpayService } from '@/lib/razorpay-client';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { amount, description, customer, notes } = body;

    if (!amount || !customer) {
      return NextResponse.json(
        { success: false, error: 'Amount and customer details are required' },
        { status: 400 }
      );
    }

    const result = await razorpayService.createRecoveryPaymentLink({
      amount: Number(amount),
      description: description || 'Mapple Recovery Payment Link',
      customer,
      notes,
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to create payment link' },
      { status: 500 }
    );
  }
}

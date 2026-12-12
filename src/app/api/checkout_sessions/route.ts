import { NextResponse } from 'next/server'
import { headers } from 'next/headers'

import { stripe } from '@/app/lib/stripe'
import { auth } from '@/app/lib/auth'

export async function POST() {

  const userSession = await auth.api.getSession({
    headers: await headers() // you need to pass the headers object.
})



  try {
    const headersList = await headers()
    const origin = headersList.get('origin')

    // Create Checkout Sessions from body params.
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          // Provide the exact Price ID (for example, price_1234) of the product you want to sell
          price: 'price_1UlRi9D8vSSd7I3r2a7xvaqb',
          quantity: 1,
        },
      ],
      mode: 'payment',
      customer_email: userSession?.user.email,
      metadata: {
        userId: userSession?.user.id  as string
      },
      success_url: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment/cencel`,
      // Provide a name (for example, hosted_web_0001) to label this Checkout integration and measure its conversion independently
      integration_identifier: 'wed_plan_web_001',
    });
    return NextResponse.redirect(session.url as string, 303)
  } catch (err) {
    const error= err instanceof Error ?err : new Error(String(err))
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
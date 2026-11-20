import https from 'https'

const paystackRequest = (path, method = 'GET', body = null) =>
  new Promise((resolve, reject) => {
    const secretKey = (process.env.PAYSTACK_SECRET_KEY || '').trim()
    if (!secretKey) {
      reject(new Error('Paystack is not configured. Set PAYSTACK_SECRET_KEY in backend .env.'))
      return
    }

    const payload = body ? JSON.stringify(body) : null
    const headers = {
      Authorization: `Bearer ${secretKey}`,
      Accept: 'application/json',
    }
    if (payload) {
      headers['Content-Type'] = 'application/json'
      headers['Content-Length'] = Buffer.byteLength(payload)
    }

    const req = https.request(
      {
        hostname: 'api.paystack.co',
        path,
        method,
        headers,
      },
      (res) => {
        let data = ''
        res.on('data', (chunk) => {
          data += chunk
        })
        res.on('end', () => {
          let json = {}
          try {
            json = data ? JSON.parse(data) : {}
          } catch (e) {
            json = { raw: data }
          }
          resolve({ status: res.statusCode, data: json })
        })
      },
    )
    req.on('error', reject)
    if (payload) req.write(payload)
    req.end()
  })

/** Start a Paystack checkout (for mobile WebBrowser flow). */
export async function initializePaystackTransaction({ email, amount, currency = 'NGN', reference, callbackUrl, metadata }) {
  if (!email || !(amount > 0)) throw new Error('Email and amount are required')
  const res = await paystackRequest('/transaction/initialize', 'POST', {
    email,
    amount: Math.round(Number(amount) * 100),
    currency: String(currency || 'NGN').toUpperCase(),
    reference: reference || undefined,
    callback_url: callbackUrl || undefined,
    metadata: metadata || undefined,
  })
  const body = res.data || {}
  if (res.status < 200 || res.status >= 300 || !body.status) {
    throw new Error(body.message || 'Could not start Paystack checkout')
  }
  return {
    authorizationUrl: body.data.authorization_url,
    accessCode: body.data.access_code,
    reference: body.data.reference,
  }
}

/**
 * Verify a Paystack transaction reference.
 * Returns { success, amount, currency, email, reference, paidAt, raw } or throws.
 */
export async function verifyPaystackTransaction(reference, expectedAmount, expectedCurrency) {
  if (!reference) throw new Error('Payment reference is required')

  const res = await paystackRequest(`/transaction/verify/${encodeURIComponent(reference)}`)
  const body = res.data || {}

  if (res.status < 200 || res.status >= 300 || !body.status) {
    throw new Error(body.message || 'Paystack verification failed')
  }

  const tx = body.data || {}
  if (tx.status !== 'success') {
    throw new Error(`Payment was not successful (status: ${tx.status || 'unknown'})`)
  }

  const paidAmount = Number(tx.amount || 0)
  const currency = (tx.currency || 'NGN').toUpperCase()
  const expectedKobo = Math.round(Number(expectedAmount || 0) * 100)

  if (expectedAmount != null && expectedAmount > 0 && paidAmount !== expectedKobo) {
    throw new Error(`Payment amount mismatch. Expected ${expectedKobo} subunits, got ${paidAmount}`)
  }

  if (expectedCurrency && currency !== String(expectedCurrency).toUpperCase()) {
    throw new Error(`Payment currency mismatch. Expected ${expectedCurrency}, got ${currency}`)
  }

  return {
    success: true,
    amount: paidAmount / 100,
    currency,
    email: (tx.customer && tx.customer.email) || tx.email,
    reference: tx.reference || reference,
    paidAt: tx.paid_at || tx.paidAt,
    raw: tx,
  }
}

/**
 * Refund a successful Paystack charge (full amount when amount omitted).
 * @returns {{ success: true, reference: string, amount: number, raw: object }}
 */
export async function refundPaystackTransaction(reference, amount, currency = 'NGN') {
  if (!reference) throw new Error('Payment reference is required to refund')
  const body = {
    transaction: String(reference).trim(),
    currency: String(currency || 'NGN').toUpperCase(),
  }
  if (amount != null && Number(amount) > 0) {
    body.amount = Math.round(Number(amount) * 100)
  }
  const res = await paystackRequest('/refund', 'POST', body)
  const json = res.data || {}
  if (res.status < 200 || res.status >= 300 || !json.status) {
    throw new Error(json.message || `Paystack refund failed (HTTP ${res.status})`)
  }
  const data = json.data || {}
  const tx = data.transaction || {}
  return {
    success: true,
    reference: tx.reference || data.reference || reference,
    amount: data.amount != null ? Number(data.amount) / 100 : Number(amount || 0),
    raw: data,
  }
}

export function paystackConfigured() {
  return Boolean((process.env.PAYSTACK_SECRET_KEY || '').trim())
}

export function paystackPublicKey() {
  return (process.env.PAYSTACK_PUBLIC_KEY || '').trim()
}

export function paystackMode() {
  const key = (process.env.PAYSTACK_SECRET_KEY || '').trim()
  if (key.startsWith('sk_live_')) return 'live'
  if (key.startsWith('sk_test_')) return 'test'
  return 'unknown'
}

export async function sendEnquiry(data: FormData, token: string) {
  const fields = Object.fromEntries(['name','user_email','topic','message','website']
    .map(key => [key, String(data.get(key) ?? '')]))
  const response = await fetch('/api/contact/', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({...fields,token}), signal:AbortSignal.timeout(20000)
  })
  const result = await response.json().catch(() => null)
  return { status: response.status, ok: response.ok && result?.ok === true, error: result?.error }
}

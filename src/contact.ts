export async function sendEnquiry(data: FormData, token: string) {
  const fields = Object.fromEntries(['name','user_email','topic','message','website']
    .map(key => [key, String(data.get(key) ?? '')]))
  const response = await fetch('/api/contact', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({...fields,token}), signal:AbortSignal.timeout(20000)
  })
  return response.status
}

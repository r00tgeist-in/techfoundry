// Link Auto-Reply (template_91m0s2q) to Contact Us in EmailJS. A second send here would duplicate it.
// Only the EmailJS public key belongs in the browser.
export async function sendEnquiry(data: FormData) {
  const field = (key: string) => String(data.get(key) ?? '').trim()
  const name = field('name')
  const user_email = field('user_email')
  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({
      service_id: 'service_nh51hwm',
      template_id: 'template_1et4x9x',
      user_id: 'koWqp4VrYubF3Ckgd',
      template_params: {
        name,
        user_email,
        subject: name + ' — ' + user_email,
        topic: field('topic'),
        message: field('message'),
      },
    }),
  })
  if (!response.ok) throw new Error('EmailJS returned ' + response.status)
}

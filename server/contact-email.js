const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escapeHtml = value => value.replace(/[&<>"']/g, char => entities[char])

// Inline styles and presentation tables keep the layout usable in email clients.
export function contactEmail({ topic, name, email, message }) {
  const label = 'font: bold 11px/16px Courier New,monospace;letter-spacing:1.4px;color:#565962'
  const wrap = 'overflow-wrap:anywhere;word-break:break-word'
  const reply = 'mailto:' + encodeURIComponent(email).replace('%40', '@')
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#f5f3ef;color:#111217;font-family:Arial,Helvetica,sans-serif">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all">New enquiry from ${escapeHtml(name)} · ${escapeHtml(email)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f5f3ef">
    <tr><td align="center" style="padding:32px 12px">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;table-layout:fixed;background:#ffffff">
        <tr><td style="padding:21px 6%;background:#101114;border-bottom:5px solid #0034eb">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
            <td style="color:#fff;font-size:22px;font-weight:bold;letter-spacing:-1.2px">techfoundry</td>
            <td align="right" style="${label};color:#d7dcff">CONTACT</td>
          </tr></table>
        </td></tr>
        <tr><td style="padding:32px 6% 24px">
          <div style="${label};color:#0034d9">NEW ENQUIRY</div>
          <h1 style="margin:6px 0 0;font-size:32px;line-height:38px;letter-spacing:-1.3px">${escapeHtml(topic)}</h1>
        </td></tr>
        <tr><td style="padding:0 6%">
          <div style="padding:18px 20px;background:#f0f3ff;border-left:3px solid #0034eb;${wrap}">
            <div style="${label}">FROM</div>
            <div dir="auto" style="margin:5px 0 2px;font-size:19px;line-height:25px;font-weight:bold">${escapeHtml(name)}</div>
            <a href="${reply}" style="color:#0034d9;font-size:15px;line-height:22px;${wrap}">${escapeHtml(email)}</a>
          </div>
        </td></tr>
        <tr><td style="padding:28px 6% 30px">
          <div style="${label}">MESSAGE</div>
          <div dir="auto" style="margin-top:9px;font-size:16px;line-height:26px;${wrap}">${escapeHtml(message).replace(/\r\n?|\n/g, '<br>')}</div>
        </td></tr>
        <tr><td style="padding:0 6% 32px">
          <a href="${reply}" style="display:inline-block;background:#0034eb;border:14px solid #0034eb;border-width:14px 22px;border-radius:28px;color:#fff;font-size:15px;font-weight:bold;text-decoration:none">Reply to sender &nbsp;↗</a>
        </td></tr>
        <tr><td style="border-top:1px solid #e5e5e8;padding:18px 6%;color:#565962;font-size:13px;line-height:20px">Sent via techfoundry.in · The sender supplied this email address.</td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`
}

const site = 'https://www.k2trekkingandexpedition.com'
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
})[c])
const table = 'role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%"'
const label = 'color:#53646a;font-size:11px;line-height:18px;letter-spacing:1.3px;font-weight:bold;text-transform:uppercase'
const wrap = 'word-wrap:break-word;overflow-wrap:anywhere;word-break:break-word'

function enquiryEmail(booking, isEmail, saved) {
  const {id, name, contact, tour, preferred_month:month, group_size:group, question} = booking
  const ref = 'K2-' + id.slice(0,8).toUpperCase()
  const groupLabel = group && group + (group === 1 ? ' traveller' : ' travellers')
  const digits = contact.replace(/\D/g,'')
  const international = contact.startsWith('+') ? digits : digits.startsWith('00') ? digits.slice(2) : ''
  // A local number has no reliable country code. Show it without guessing a WhatsApp destination.
  const whatsapp = /^[1-9]\d{6,14}$/.test(international) ? 'https://wa.me/' + international : ''
  const reply = isEmail ? 'mailto:' + encodeURIComponent(contact).replace('%40','@') : whatsapp
  const replyLabel = isEmail ? 'Reply by email' : 'Open WhatsApp'
  const initials = name.split(/\s+/).slice(0,2).map(part => Array.from(part)[0]).join('').toUpperCase()
  const text = [
    'K2 Trekking & Expedition', 'New trip enquiry · ' + ref, tour, '',
    'Traveller: ' + name, (isEmail ? 'Email: ' : 'WhatsApp: ') + contact,
    month && 'Preferred month: ' + month, group && 'Group size: ' + groupLabel,
    question && '\nMessage from the traveller\n' + question,
    whatsapp && '\nWhatsApp: ' + whatsapp,
    saved && '\nAdmin dashboard: ' + site + '/admin/',
  ].filter(Boolean).join('\n')

  const details = [
    month && ['Trip month',month], group && ['Group size',groupLabel],
  ].filter(Boolean)
  const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>New trip enquiry · ${ref}</title>
<style>
@media only screen and (max-width:480px) {
  .outer {padding:12px 6px!important}
  .inside {padding:23px 18px!important}
  .trip {font-size:25px!important;line-height:31px!important}
  .fact {padding:12px!important}
  .action {display:block!important;width:100%!important;text-align:center!important;padding:0!important}
  .admin {display:block!important;padding:15px 0 0!important}
}
</style></head>
<body style="margin:0;background:#f3f1eb;font-family:Arial,Helvetica,sans-serif;color:#102733">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${escapeHtml([name,month,groupLabel].filter(Boolean).join(' · '))}</div>
<table ${table} bgcolor="#f3f1eb"><tr><td class="outer" align="center" style="padding:28px 10px">
<table ${table} bgcolor="#ffffff" style="max-width:600px;table-layout:fixed;border:1px solid #e3e1da;border-radius:18px;border-spacing:0;font-family:Arial,Helvetica,sans-serif;color:#102733">
<tr><td bgcolor="#0b202c" style="border-radius:17px 17px 0 0;border-bottom:4px solid #ef903b">
<img src="${site}/social/enquiry-header.jpg" width="598" alt="K2 Trekking &amp; Expedition" style="width:100%;height:auto;display:block;border:0;border-radius:17px 17px 0 0;color:#ffffff;font-size:20px;line-height:48px">
</td></tr>
<tr><td class="inside" style="padding:30px 36px 32px;${wrap}">
<table ${table}><tr><td style="${label};color:#a74510">New trip enquiry</td>
<td align="right" style="font:12px/18px 'Courier New',monospace;color:#53646a">${ref}</td></tr></table>
<h1 class="trip" style="margin:8px 0 22px;font-size:30px;line-height:36px;letter-spacing:-0.8px;${wrap}">${escapeHtml(tour)}</h1>
<table ${table} style="table-layout:fixed"><tr>
<td width="60" valign="middle"><table role="presentation" cellspacing="0" cellpadding="0"><tr>
<td width="46" height="46" bgcolor="#102d3a" align="center" style="border-radius:50%;color:#ffffff;font-weight:bold;font-size:16px">${escapeHtml(initials)}</td>
</tr></table></td>
<td style="font-size:17px;line-height:24px;${wrap}"><strong>${escapeHtml(name)}</strong><br>
<span style="font-size:15px;color:#455c66;word-break:break-all">${escapeHtml(contact)}</span></td>
</tr></table>
${details.length ? `<table ${table} bgcolor="#f7f5ef" style="margin-top:23px;border-radius:10px;table-layout:fixed"><tr>
${details.map(([key,value],i)=>`<td class="fact" valign="top" style="padding:15px 20px;${i ? 'border-left:1px solid #e3dfd5;' : ''}${wrap}">
<div style="${label}">${key}</div><div style="margin-top:3px;font-size:16px;line-height:23px;font-weight:bold">${escapeHtml(value)}</div>
</td>`).join('')}
</tr></table>` : ''}
${question ? `<div style="margin-top:24px;${label}">Traveller’s message</div>
<p style="margin:6px 0 0;font-size:16px;line-height:25px;color:#304651;${wrap}">${escapeHtml(question).replace(/\r\n?|\n/g,'<br>')}</p>` : ''}
${reply || saved ? `<table ${table} style="margin-top:24px;border-top:1px solid #e4e7e6"><tr><td style="padding-top:22px">
<table ${table}><tr>
${reply ? `<td class="action" width="190" align="center" bgcolor="#f79541" style="border-radius:8px">
<a href="${escapeHtml(reply)}" style="display:block;font-size:15px;font-weight:bold;line-height:46px;text-decoration:none;color:#0b202c">${replyLabel} &nbsp;↗</a></td>` : ''}
${saved ? `<td class="${reply ? 'action admin' : ''}" align="${reply ? 'right' : 'left'}">
<a href="${site}/admin/" style="color:#153847;text-decoration:underline;font-size:14px;font-weight:bold;line-height:24px">Open dashboard</a></td>` : ''}
</tr></table></td></tr></table>` : ''}
</td></tr></table>
<p style="margin:16px 0 0;color:#53646a;font:12px/19px Arial,Helvetica,sans-serif">K2 Trekking &amp; Expedition &nbsp;·&nbsp; Skardu, Pakistan</p>
</td></tr></table></body></html>`
  return { subject:'New trip enquiry · ' + tour.slice(0,90) + ' · ' + ref, text, html }
}

module.exports = {enquiryEmail}

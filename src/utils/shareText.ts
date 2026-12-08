/** The message that goes out when a reader shares a story on WhatsApp, Telegram, email or the phone's share sheet. */
export function shareMessage(o: { title: string; url: string; site: string; more: Array<{ title: string; url: string }>; channel?: string; group?: string }): string {
  const lines = [`📰 *${o.title.trim()}*`, '', `👉 पूरी ख़बर पढ़ें: ${o.url}`];
  const more = o.more.filter((m) => m.url !== o.url).slice(0, 4);
  if (more.length) lines.push('', '🔥 ये भी पढ़ें:', ...more.map((m, i) => `${i + 1}. ${m.title.trim()}\n${m.url}`));
  const ok = (u?: string) => !!u && /^https:\/\//.test(u.trim());
  if (ok(o.channel) || ok(o.group)) lines.push('');
  if (ok(o.channel)) lines.push(`📢 WhatsApp चैनल से जुड़ें: ${o.channel!.trim()}`);
  if (ok(o.group)) lines.push(`👥 WhatsApp ग्रुप से जुड़ें: ${o.group!.trim()}`);
  if (o.site.trim()) lines.push('', `— ${o.site.trim()}`);
  return lines.join('\n');
}

/**
 * What lands on the clipboard when a reader copies text from a story: the headline, its search description,
 * the link and 2–3 trending stories, never the story text itself.
 */
export function copyMessage(o: { title: string; desc: string; url: string; site: string; more: Array<{ title: string; url: string }> }): string {
  const lines = [o.title.trim()];
  if (o.desc.trim()) lines.push('', o.desc.trim());
  lines.push('', `पूरी ख़बर पढ़ें: ${o.url}`);
  const more = o.more.filter((m) => m.url !== o.url).slice(0, 3);
  if (more.length) lines.push('', 'ये भी पढ़ें:', ...more.map((m, i) => `${i + 1}. ${m.title.trim()}\n${m.url}`));
  if (o.site.trim()) lines.push('', `— ${o.site.trim()}`);
  return lines.join('\n');
}

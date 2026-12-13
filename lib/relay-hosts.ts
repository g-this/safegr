/** Hosts the fetch relay may contact. Mirrors the water suppliers in worker/water_sources.py plus the beach portal and the Civil Protection feed. */
export const RELAY_HOSTS = [
  'deyach.gr', 'deyah.gr', 'deyai.gr', 'deyan.gr', 'deyao.gr', 'deyap.gr', 'eyath.gr', 'eydap.gr',
  'bathingwaterprofiles.gr', 'civilprotection.gov.gr',
];

export function relayAllowed(u: URL): boolean {
  const host = u.hostname.toLowerCase().replace(/^www\./, '');
  return u.protocol === 'https:' && !u.username && !u.password && !u.port && RELAY_HOSTS.includes(host);
}

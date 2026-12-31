export function excluded(host: string, domains: string[]) {
  return domains.some(
    (domain) => host === domain || host.endsWith("." + domain),
  );
}

export async function pack(data: string) {
  const compressed = await new Response(
    new Blob([data]).stream().pipeThrough(new CompressionStream("gzip")),
  ).arrayBuffer();
  if (compressed.byteLength > 65000) throw Error();
  const chunks = btoa(String.fromCharCode(...new Uint8Array(compressed))).match(
    /.{1,7000}/g,
  )!;
  const snapshot = crypto.randomUUID();
  const items: Record<string, unknown> = { snapshot, parts: chunks.length };
  chunks.forEach((chunk, i) => (items["part" + i] = snapshot + chunk));
  for (let i = chunks.length; i < 13; i++) items["part" + i] = "";
  return items;
}
export async function unpack(data: Record<string, unknown>) {
  if (
    !Number.isInteger(data.parts) ||
    Number(data.parts) < 1 ||
    Number(data.parts) > 13 ||
    typeof data.snapshot !== "string"
  )
    throw Error();
  let text = "";
  for (let i = 0; i < Number(data.parts); i++) {
    const chunk = data["part" + i];
    if (typeof chunk !== "string" || !chunk.startsWith(data.snapshot))
      throw Error();
    text += chunk.slice(data.snapshot.length);
  }
  const bytes = Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
  return await new Response(
    new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")),
  ).text();
}

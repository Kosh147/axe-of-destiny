// Saves shrink to a twentieth when packed. The first byte says how: 1 gzip, 0 plain text (old browsers).

const through = async (bytes: Uint8Array, s: { readable: ReadableStream; writable: WritableStream }) =>
  new Uint8Array(await new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(s as ReadableWritablePair)).arrayBuffer());

const marked = (mark: number, bytes: Uint8Array) => { const out = new Uint8Array(bytes.length + 1); out[0] = mark; out.set(bytes, 1); return out; };

export async function pack(text: string): Promise<Uint8Array> {
  const bytes = new TextEncoder().encode(text);
  return typeof CompressionStream === 'undefined' ? marked(0, bytes) : marked(1, await through(bytes, new CompressionStream('gzip')));
}

export async function unpack(data: Uint8Array): Promise<string> {
  const body = data.slice(1);
  if (data[0] === 0) return new TextDecoder().decode(body);
  if (typeof DecompressionStream === 'undefined') throw new Error('This browser is too old to open cloud saves.');
  return new TextDecoder().decode(await through(body, new DecompressionStream('gzip')));
}

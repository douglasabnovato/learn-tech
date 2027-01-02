/* conferir-capas.mjs: diz quais cópias em JPG da prévia (public/previas) ficaram velhas, porque a arte da capa mudou.
   capas-da-previa.json guarda o sha256 da capa em WebP no dia em que a cópia foi feita; aqui ele é comparado com a capa
   que está no ar. Roda à mão (npm run conferir-capas), fora da CI: quando rodar está em docs/COMO-EVOLUIR.md.
   Sai com 1 se alguma cópia está velha ou se alguma capa não pôde ser conferida. */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { PASTA } from "../src/constants/capasNaPrevia.js";

export const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

/* Uma linha por capa com problema. Um 404 é problema da capa, que saiu do lugar; rede e erro 5xx são do servidor. */
export async function conferirCapas(lista, buscar) {
  const conferir = async ([nome, sha]) => {
    try {
      const r = await buscar(`${PASTA}${nome}.webp`);
      if (r.status === 404) return `saiu do ar: ${nome}`;
      if (!r.ok) return `não conferida: ${nome} (erro ${r.status} no servidor)`;
      const novo = sha256(Buffer.from(await r.arrayBuffer()));
      return novo === sha ? null : `cópia velha: ${nome} (sha256 da arte nova: ${novo})`;
    } catch {
      return `não conferida: ${nome} (sem resposta do servidor)`;
    }
  };
  return (await Promise.all(Object.entries(lista).map(conferir))).filter(Boolean);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const lista = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "capas-da-previa.json"), "utf8"));
  const problemas = await conferirCapas(lista, (url) => fetch(url, { signal: AbortSignal.timeout(15_000) }));
  for (const linha of problemas) console.error(`✖ ${linha}`);
  const total = Object.keys(lista).length;
  if (problemas.length) console.error(`\n${problemas.length} de ${total} capas com problema. O que fazer: docs/COMO-EVOLUIR.md.`);
  else console.log(`✔ ${total} capas conferidas: nenhuma cópia velha`);
  process.exitCode = problemas.length ? 1 : 0;
}

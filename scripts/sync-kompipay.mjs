// Run from the Kompi repository root with Node 24.
// node scripts/sync-kompipay.mjs ../kompipay [--write]
import { readFile, writeFile, mkdir } from "node:fs/promises"
import { execFileSync } from "node:child_process"
import { resolve, dirname } from "node:path"
import { createHash } from "node:crypto"
const source = process.argv[2]
const write = process.argv[3] === "--write"
const ref = "kompipay-source.json"
if (!source && write) throw new Error("Supply a clean KompiPay checkout")
const pairs = ["core.ts","MoneyDesk.tsx","desk.module.css"].map(f => ["src/lib/kompipay/"+f,"src/lib/kompipay/"+f])
pairs.push(["scripts/kompipay-core.test.mjs","tests/kompipay-core.test.mjs"])
const digest = data => createHash("sha256").update(data).digest("hex")
const manifest = write ? {repository:"willotheartist/kompipay",commit:execFileSync("git",["rev-parse","HEAD"],{cwd:source,encoding:"utf8"}).trim(),files:{}} : JSON.parse(await readFile(ref,"utf8"))
const snapshots=[]
for (const [from,to] of pairs) {
  const data=source?await readFile(resolve(source,from)):await readFile(to)
  if (source && write && !data.equals(execFileSync("git",["show","HEAD:"+from],{cwd:source}))) throw new Error("Uncommitted upstream change in "+from)
  if (!write && (digest(data)!==manifest.files[to] || !data.equals(await readFile(to)))) throw new Error("KompiPay source mismatch in "+to)
  snapshots.push({to,data})
}
if (write) {
  for (const {to,data} of snapshots) {
    await mkdir(dirname(to),{recursive:true})
    await writeFile(to,data)
    manifest.files[to]=digest(data)
  }
  await writeFile(ref,JSON.stringify(manifest,null,2)+"\n")
}
console.log("KompiPay source verified at "+manifest.commit)

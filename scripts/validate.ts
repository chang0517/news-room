// briefings/*.json 형식 검사. 예약 작업이 커밋하기 전에, 그리고 빌드할 때 돌아감.
// 실행: npm run validate
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { validateBriefing, validateScene } from "../src/lib/schema.ts";

const dir = join(import.meta.dirname, "..", "briefings");
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
let bad = 0;

for (const f of files) {
  const id = f.replace(/\.json$/, "");
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(join(dir, f), "utf8"));
  } catch (err) {
    console.error(`✗ ${f}: JSON 파싱 실패 — ${(err as Error).message}`);
    bad++;
    continue;
  }
  const errors = validateBriefing(data, id);
  if (errors.length) {
    bad++;
    console.error(`✗ ${f}`);
    for (const e of errors) console.error(`   - ${e}`);
  } else {
    console.log(`✓ ${f}`);
  }
}

if (!files.length) console.log("briefings/ 폴더에 브리핑이 아직 없음");
if (bad) {
  console.error(`\n${bad}개 파일에 문제가 있음. 고친 뒤 다시 실행해.`);
  process.exit(1);
}

// skills/catalog.json (Skills 모음)
import { validateCatalog } from "../src/lib/skillSchema.ts";
const catPath = join(import.meta.dirname, "..", "skills", "catalog.json");
try {
  const catalog = JSON.parse(readFileSync(catPath, "utf8"));
  const errs = validateCatalog(catalog);
  for (const s of catalog) errs.push(...(s.scene ? validateScene(s.scene, `${s.slug}.scene`) : [`${s.slug}.scene: 눌러 가며 보는 그림이 필요함`]));
  if (errs.length) {
    console.error("✗ skills/catalog.json");
    for (const e of errs) console.error(`   - ${e}`);
    process.exit(1);
  }
  console.log("✓ skills/catalog.json");
} catch (err) {
  console.error(`✗ skills/catalog.json: ${(err as Error).message}`);
  process.exit(1);
}

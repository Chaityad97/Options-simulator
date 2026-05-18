const fs = require("fs-extra");
const path = require("path");
const glob = require("glob");
const { transform } = require("sucrase");

async function main() {
  const target = process.argv[2] || "frontend/src/components";
  const root = path.resolve(process.cwd(), target);

  console.log("Searching for TypeScript files in:", root);

  // Modified pattern to search in current directory
  const pattern = "**/*.+(ts|tsx)";
  const files = glob.sync(pattern, { 
    cwd: root,
    absolute: true,
    nodir: true 
  });

  console.log("Found files:", files.length);

  if (!files.length) {
    console.log("No .ts/.tsx files found under", root);
    return;
  }

  let count = 0;
  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    const outExt = ext === ".tsx" ? ".jsx" : ".js";
    const outPath = file.slice(0, -ext.length) + outExt;

    console.log(`Processing: ${file}`);
    const src = await fs.readFile(file, "utf8");

    const { code } = transform(src, {
      transforms: ["typescript", "jsx"],
      jsxRuntime: "automatic",
    });

    await fs.outputFile(outPath, code, "utf8");
    count++;
    console.log("Converted:", path.relative(process.cwd(), file), "->", path.relative(process.cwd(), outPath));
  }

  console.log(`Done. Converted ${count} files.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
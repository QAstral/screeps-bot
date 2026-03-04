const fs = require("fs")
const path = require("path")

const rootDir = path.join(__dirname, "..")
const compileDir = path.join(__dirname, "out")
const skipDirs = new Set(["node_modules", "build", "src"])

function collectJsFiles(dir, relPath = "") {
    const out = []
    const entries = fs.readdirSync(dir, { withFileTypes: true })
    for (const e of entries) {
        const full = path.join(dir, e.name)
        const rel = relPath ? `${relPath}/${e.name}` : e.name
        if (e.isDirectory()) {
            if (skipDirs.has(e.name)) continue
            out.push(...collectJsFiles(full, rel))
        } else if (e.name.endsWith(".js")) {
            out.push({ full, rel })
        }
    }
    return out
}

function fixRequires(content, currentDir, flatNamesSet, resolveRoot) {
    return content.replace(/require\("([^"]+)"\)/g, (match, reqPath) => {
        if (!reqPath.startsWith(".")) return match
        const absReq = path.resolve(resolveRoot, currentDir, reqPath)
        const relReq = path.relative(resolveRoot, absReq).replace(/\\/g, "/")
        let flatReq = relReq.replace(/\//g, ".")
        if (!flatReq.endsWith(".js")) {
            const base = flatReq.replace(/\.js$/, "")
            if (flatNamesSet.has(base + ".index")) flatReq = base + ".index"
            else if (!flatNamesSet.has(base)) flatReq = base + ".index"
        } else {
            flatReq = flatReq.replace(/\.js$/, "")
        }
        return `require("./${flatReq}")`
    })
}

// 1. Collect all .js from build/out (tsc output)
const toFlatten = fs.existsSync(compileDir) ? collectJsFiles(compileDir, "") : []

// 2. Build set of flat names (without .js) that we will have after flatten
const flatNamesSet = new Set()
for (const { rel } of toFlatten) {
    const flatBase = rel.replace(/\//g, ".").replace(/\.js$/, "")
    flatNamesSet.add(flatBase)
}
const rootJs = fs.readdirSync(rootDir).filter((f) => f.endsWith(".js"))
for (const f of rootJs) {
    flatNamesSet.add(f.replace(/\.js$/, ""))
}

// 3. Write flattened files to root, delete from compileDir
for (const { full, rel } of toFlatten) {
    const flatName = rel.replace(/\//g, ".")
    const currentDir = path.dirname(rel).replace(/\\/g, "/")
    let content = fs.readFileSync(full, "utf8")
    content = fixRequires(content, currentDir, flatNamesSet, compileDir)
    fs.writeFileSync(path.join(rootDir, flatName), content)
    fs.unlinkSync(full)
}

// 4. Remove empty dirs under build/out (bottom-up)
function removeEmptyDirs(dir, keepRoot) {
    const entries = fs.readdirSync(dir, { withFileTypes: true })
    for (const e of entries) {
        if (e.isDirectory()) {
            removeEmptyDirs(path.join(dir, e.name), false)
        }
    }
    if (!keepRoot && fs.readdirSync(dir).length === 0) {
        fs.rmdirSync(dir)
    }
}
if (fs.existsSync(compileDir)) {
    removeEmptyDirs(compileDir, true)
}

// 5. Fix requires in .js files already in root (main.js, etc.)
const rootFiles = fs.readdirSync(rootDir)
for (const f of rootFiles) {
    if (!f.endsWith(".js")) continue
    const full = path.join(rootDir, f)
    let content = fs.readFileSync(full, "utf8")
    content = fixRequires(content, ".", flatNamesSet, rootDir)
    fs.writeFileSync(full, content)
}

console.log("Flattened to root with dot names.")

const fs = require("node:fs");
const path = require("node:path");
const { createCipheriv, createHmac, randomBytes } = require("node:crypto");

const keyPath = process.argv[2];
const portraitsOnly = process.argv.includes("--portraits-only");
const closeupsOnly = process.argv.includes("--closeups-only");
const castGallery = process.argv.includes("--cast-gallery");
const woodlandMotion = process.argv.includes("--woodland-motion-only");
const artOnly = closeupsOnly || woodlandMotion || castGallery || portraitsOnly || process.argv.includes("--art-only");
const woodlandClip = name => /-motion-3(?:[01][0-9]|2[0-3])\.webp$/.test(name);
if (!keyPath) throw Error("Pass the path to the existing protected game key file");
const { salt, iterations, key } = JSON.parse(fs.readFileSync(keyPath, "utf8"));
const baseKey = Buffer.from(key, "base64");
if (baseKey.length !== 32 || Buffer.from(salt,"base64").length !== 16 ||
    !Number.isInteger(iterations) || iterations < 100000) throw Error("Invalid protected game key");
const scope = "Boardgame Pages / theme media / v1";
const mediaKey = createHmac("sha256", baseKey).update(scope).digest();
const root = path.join(__dirname, "../dist");
const directory = path.join(root, "protected-themes");
fs.mkdirSync(directory, { recursive:true });
const themes = ["arcane", "woodland", "occult", "ember"];
function pack(theme, kind, bytes) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", mediaKey, nonce);
  cipher.setAAD(Buffer.from(theme + "/" + kind));
  const encrypted = Buffer.concat([cipher.update(bytes), cipher.final()]);
  fs.writeFileSync(path.join(directory, theme + "-" + kind + ".bin"),
    Buffer.concat([nonce, encrypted, cipher.getAuthTag()]));
}
const manifestFile = path.join(directory, "manifest.json");
const manifest = JSON.stringify({ salt, iterations, scope });
if (artOnly && fs.readFileSync(manifestFile, "utf8") !== manifest)
  throw Error("The existing music needs the same key configuration");
if (!artOnly) fs.writeFileSync(manifestFile, manifest);
const selectedThemes = woodlandMotion ? ["woodland"] : castGallery ? ["woodland", "occult", "ember"] : themes;
for (const theme of selectedThemes) {
  const dir = path.join(root, "art/private-themes");
  if(closeupsOnly){
    for(const name of fs.readdirSync(dir)){
      const item=/-(closeup-[0-9]+)\.webp$/.exec(name);
      if(name.startsWith(theme+"-")&&item)pack(theme,item[1],fs.readFileSync(path.join(dir,name)));
    }
    continue;
  }
  const files = fs.readdirSync(dir).filter(name =>
    name.startsWith(theme + "-") && /-(portrait|prop|motion)-[0-9]+\.webp$/.test(name) &&
    (!portraitsOnly || !name.includes("-motion-")) && (!woodlandMotion || woodlandClip(name)) &&
    (!castGallery || (theme === "woodland"
      ? !name.includes("-motion-") || woodlandClip(name)
      : /-motion-34[01]\.webp$/.test(name)))).sort();
  if (theme !== "arcane" && !files.length) throw Error("Missing private artwork for " + theme);
  const images = files.map(name => [name, fs.readFileSync(path.join(dir, name)).toString("base64")]);
  const art = images.filter(([name]) => !name.includes("-motion-"));
  if (!woodlandMotion && (!castGallery || theme === "woodland")) pack(theme, "art", Buffer.from(JSON.stringify(art), "utf8"));
  for (const [name, data] of images) {
    const motion = /-(motion-[0-9]+)\.webp$/.exec(name);
    if (motion) pack(theme, motion[1], Buffer.from(data, "base64"));
  }
  if (!artOnly) pack(theme, "music", fs.readFileSync(path.join(root, "audio/private-themes", theme + ".mp3")));
}
console.log("Encrypted media for " + selectedThemes.join(", ") + ".");

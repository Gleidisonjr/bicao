"""Monta src/data/extra.ts e as ilustrações a partir de conteudo/*.txt.

Uso: python3 scripts/conteudo.py <pasta assets do pacote @lobehub/fluent-emoji-3d>
"""
import glob, io, os, re, sys, unicodedata
from PIL import Image

src = sys.argv[1]
files = {f[:-5] for f in os.listdir(src)}


def key(e):
    """Nome do arquivo da ilustração; tolera a falta do seletor de variação."""
    cps = [f"{ord(c):04x}" for c in e]
    for cand in ("-".join(cps), "-".join(c for c in cps if c != "fe0f"), "-".join(cps + ["fe0f"])):
        if cand in files:
            return cand
    bare = [c for c in cps if c != "fe0f"]
    return next((f for f in files if [c for c in f.split("-") if c != "fe0f"] == bare), None)


def split(s):
    out = []
    for c in s:
        joined = out and (out[-1][-1] == "\u200d" or c in "\u200d\ufe0f\u20e3" or 0x1F3FB <= ord(c) <= 0x1F3FF)
        flag = out and len(out[-1]) == 1 and 0x1F1E6 <= ord(out[-1]) <= 0x1F1FF and 0x1F1E6 <= ord(c) <= 0x1F1FF
        if joined or flag:
            out[-1] += c
        else:
            out.append(c)
    return out


plain = lambda s: "".join(c for c in unicodedata.normalize("NFD", s.lower()) if c.isalnum())
base_words = open("src/data/words.ts", encoding="utf8").read()
base = {m[1]: [r.split("|")[0] for r in m[2].strip().split("\n")] for m in re.finditer(r"  (\w+): `\n(.*?)`", base_words, re.S)}
seen = {plain(w): c for c, ws in base.items() for w in ws}
used, missing, dup, bad = {}, {}, [], []


def art(emojis, who):
    keys = []
    for e in split(emojis):
        k = key(e)
        if k:
            keys.append(used.setdefault(k, len(used)))
        else:
            missing.setdefault(e, []).append(who)
    if not keys:
        bad.append(who)
    return keys


art_base = {}
for line in open("conteudo/base.txt", encoding="utf8"):
    cat = next(c for c in base if line.startswith(c))
    items = line.strip()[len(cat):].split(";")
    assert len(items) == len(base[cat]), f"{cat}: {len(items)} imagens para {len(base[cat])} palavras"
    art_base[cat] = [art(e, w) for e, w in zip(items, base[cat])]

cats, extra = {}, {}
for f in sorted(glob.glob("conteudo/[0-9]*.txt")):
    for line in open(f, encoding="utf8"):
        line = line.strip()
        if line.startswith("#"):
            cid, pt, en, icon = line[2:].split("|")
            if cid not in base:
                cats.setdefault(cid, (pt, en, icon))
            cur = extra.setdefault(cid, [])
        elif line:
            word, hint, emo = line.split("|")
            p = plain(word)
            if p in seen:
                dup.append(word)
                continue
            if p in plain(hint):
                bad.append("dica entrega: " + word)
            seen[p] = cid
            keys = art(emo, word)
            if keys:
                cur.append((word, hint, keys))

print(f"{sum(map(len, base.values())) + sum(map(len, extra.values()))} palavras, {len(used)} ilustrações, {len(base) + len(cats)} categorias")
print("repetidas:", ", ".join(dup))
print("sem ilustração:", missing)
print("problemas:", bad)
os.makedirs("assets/art", exist_ok=True)
for old in glob.glob("assets/art/*"):
    os.remove(old)
for k, i in used.items():
    im = Image.open(f"{src}/{k}.webp").convert("RGBA")
    im.thumbnail((144, 144), Image.LANCZOS)
    im.save(f"assets/art/{i}.webp", quality=82, method=6)
esc = lambda s: s.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")
with open("src/data/extra.ts", "w", encoding="utf8") as o:
    o.write("// Gerado por scripts/conteudo.py a partir de conteudo/. Edite lá.\n")
    o.write("// palavra | dica | ilustrações\n")
    o.write("export const NEW_CATEGORIES: [string, string, string, string][] = [\n")
    for c, (pt, en, icon) in cats.items():
        o.write(f"  ['{c}', '{pt}', '{en}', '{icon}'],\n")
    o.write("];\nexport const BASE_ART: Record<string, string> = {\n")
    for c, rows in art_base.items():
        o.write(f"  {c}: '{';'.join(','.join(map(str, r)) for r in rows)}',\n")
    o.write("};\nexport const EXTRA: Record<string, string> = {\n")
    for c, rows in extra.items():
        o.write(f"  {c}: `\n" + "\n".join(f"{esc(w)}|{esc(h)}|{','.join(map(str, k))}" for w, h, k in rows) + "`,\n")
    o.write("};\n")
with open("src/data/art.ts", "w") as o:
    o.write("// Gerado por scripts/conteudo.py. Ilustrações: Fluent Emoji, da Microsoft (licença MIT).\nexport const ART = [\n")
    o.writelines(f"  require('../../assets/art/{i}.webp'),\n" for i in range(len(used)))
    o.write("] as number[];\n")

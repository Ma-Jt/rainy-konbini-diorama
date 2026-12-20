#!/usr/bin/env python3
"""Bundle Rainy Konbini Diorama (Three.js r160 + OrbitControls + all src/*.js)
into a 100% standalone offline classic-script HTML file that opens directly by
double-clicking (file://) or on GitHub Pages without external dependencies."""

import hashlib
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))


def read_text(rel_path):
    with open(os.path.join(ROOT, rel_path), "r", encoding="utf-8") as f:
        return f.read()


def escape_script_close(code):
    return code.replace("</script>", "<\\/script>")


def convert_three(src):
    idx = src.rfind("export {")
    assert idx != -1, "Could not find export block in three.module.js"
    body = src[:idx]
    export_tail = src[idx:].replace("export {", "return {", 1)
    wrapped = "window.THREE = (function() {\n" + body + "\n" + export_tail + "\n})();\n"
    return escape_script_close(wrapped)


def convert_orbit_controls(src):
    # Replace leading `import { ... } from 'three';` with destructuring from window.THREE
    m_imp = re.match(r"^\s*import\s*\{([\s\S]*?)\}\s*from\s*['\"]three['\"]\s*;", src)
    assert m_imp, "Could not find leading three import in OrbitControls.js"
    names = m_imp.group(1).strip()
    rest = src[m_imp.end() :]
    idx = rest.rfind("export {")
    assert idx != -1, "Could not find export block in OrbitControls.js"
    body = rest[:idx]
    export_tail = rest[idx:].replace("export {", "return {", 1)
    wrapped = (
        '__M["OrbitControls"] = (function() {\n'
        f"const {{ {names} }} = window.THREE;\n"
        + body
        + "\n"
        + export_tail
        + "\n})();\n"
    )
    return escape_script_close(wrapped)


def convert_module(mod_name, src):
    lines = src.splitlines()
    out = []
    exports = []
    i = 0
    while i < len(lines):
        line = lines[i]
        if re.match(r"^\s*import\b", line):
            stmt = line
            while ";" not in stmt and i + 1 < len(lines):
                i += 1
                stmt += "\n" + lines[i]
            m_star = re.match(
                r"^\s*import\s+\*\s+as\s+(\w+)\s+from\s+['\"]([^'\"]+)['\"]\s*;", stmt
            )
            m_named = re.match(
                r"^\s*import\s*\{([\s\S]*?)\}\s*from\s+['\"]([^'\"]+)['\"]\s*;", stmt
            )
            if m_star:
                alias, target = m_star.group(1), m_star.group(2)
                if target == "three":
                    out.append(f"const {alias} = window.THREE;")
                else:
                    key = os.path.basename(target).replace(".js", "")
                    out.append(f'const {alias} = __M["{key}"];')
            elif m_named:
                names, target = m_named.group(1).strip(), m_named.group(2)
                key = os.path.basename(target).replace(".js", "")
                names_js = re.sub(r"\b(\w+)\s+as\s+(\w+)\b", r"\1: \2", names)
                out.append(f'const {{ {names_js} }} = __M["{key}"];')
            else:
                raise ValueError(f"Unsupported import in {mod_name}: {stmt}")
            i += 1
            continue

        m_exp = re.match(
            r"^(\s*)export\s+(const|let|var|function|class)\s+(\w+)(.*)$", line
        )
        if m_exp:
            indent, kw, name, rest = m_exp.groups()
            exports.append(name)
            out.append(f"{indent}{kw} {name}{rest}")
            i += 1
            continue

        out.append(line)
        i += 1

    body = "\n".join(out)
    exp_obj = ", ".join(exports)
    if mod_name == "main":
        wrapped = (
            "(function() {\n"
            + body
            + "\n})();\n"
        )
    else:
        wrapped = (
            f'__M["{mod_name}"] = (function() {{\n'
            + body
            + f"\nreturn {{ {exp_obj} }};\n}})();\n"
        )
    return escape_script_close(wrapped)


def main():
    three_js = convert_three(read_text("vendor/three.module.js"))
    orbit_js = convert_orbit_controls(read_text("vendor/OrbitControls.js"))

    module_order = [
        "palette",
        "textures",
        "baseAndRoads",
        "konbini",
        "streetProps",
        "weatherAndPost",
        "main",
    ]
    app_chunks = ['const __M = Object.create(null);\n', orbit_js]
    for mod in module_order:
        app_chunks.append(convert_module(mod, read_text(f"src/{mod}.js")))

    html = f"""<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>雨夜便利店街角</title>
  <style>
    *, *::before, *::after {{
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }}
    html, body {{
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #0b1022;
      user-select: none;
      -webkit-user-select: none;
    }}
    canvas {{
      display: block;
      width: 100%;
      height: 100%;
      cursor: grab;
      touch-action: none;
    }}
    canvas:active {{
      cursor: grabbing;
    }}
  </style>
</head>
<body>
<script>
{three_js}
</script>
<script>
{"".join(app_chunks)}
</script>
</body>
</html>
"""

    docs_dir = os.path.join(ROOT, "docs")
    os.makedirs(docs_dir, exist_ok=True)

    standalone_root = os.path.join(ROOT, "雨夜便利店街角.html")
    docs_index = os.path.join(docs_dir, "index.html")
    nojekyll = os.path.join(docs_dir, ".nojekyll")

    for target in (standalone_root, docs_index):
        with open(target, "w", encoding="utf-8", newline="\n") as f:
            f.write(html)

    with open(nojekyll, "w", encoding="utf-8") as f:
        f.write("")

    data = html.encode("utf-8")
    sha256 = hashlib.sha256(data).hexdigest()
    size_bytes = len(data)
    print(f"Built standalone HTML: {size_bytes} bytes ({size_bytes / 1024:.1f} KiB / {size_bytes / (1024*1024):.2f} MiB)")
    print(f"SHA-256: {sha256}")


if __name__ == "__main__":
    main()

#!/usr/bin/env bash
# Deploy this lab to https://plasticmind.com/labs/polymer/.
#
# Usage: scripts/deploy-lab.sh [--dry-run]
#
# The lab runs as a Cloudflare Worker with static assets. wrangler.jsonc sets its
# route on plasticmind.com, so this repository deploys on its own and the
# plasticmind.com Labs page only links to it.
#
# stage() copies the files the lab needs into $dest. List files and folders by
# name; never copy a whole folder that could hold node_modules, .env files, or
# licensed assets. The script then writes lab.json with the date of the lab's
# latest commit, adds Google Analytics to the staged pages, checks the files, and
# runs wrangler deploy. With --dry-run, it stages and checks without publishing.

set -euo pipefail

slug=polymer
root=$(cd "$(dirname "$0")/.." && pwd)
stage_dir="$root/.deploy"
dest="$stage_dir/labs/$slug"

stage() {
  # Take the newest Gradient Lab release, so its new gradients arrive with each deploy. The tests stop one that breaks Polymer.
  npm update @plasticmind/gradient-lab --no-audit --no-fund
  npm test --silent
  node scripts/list-tracks.js # the tracks whose plays count
  npm run build --silent
  cp dist/index.html dist/icon.svg LICENSE "$dest/"
  cp -R dist/assets "$dest/"
  cat node_modules/@fontsource/{rajdhani,share-tech-mono}/LICENSE > "$dest/assets/FONT-LICENSES.txt"
  cp site/preview.webp site/og.jpg "$dest/"
  # Strudel is AGPL-3.0, so visitors get the source of the version they are using.
  zip -qrX "$dest/polymer-source.zip" src public test tools scripts site worker index.html package.json package-lock.json \
    vite.config.js wrangler.jsonc README.md LICENSE -x '*.DS_Store'
}

rm -rf "$stage_dir"
mkdir -p "$dest"
(cd "$root" && stage)
find "$stage_dir" -name .DS_Store -delete
# lab.json "updated": the author date of the latest commit to this lab's own work
# (in this folder). Commits that only publish the lab don't count, so publishing
# an old project doesn't make it look new. Mark those with a subject that starts
# "Labs:" (or "<type>(labs):" in a conventional-commit repository), or with a
# note: git notes --ref=labs add -m labs-publish <commit>
updated=$(cd "$root" && git log -1 --format=%aI --notes=labs -E --invert-grep \
  --grep='^(Labs:|[a-z]+\(labs\)!?:|labs-publish$)' -- . 2>/dev/null || true)
if [[ -z "$updated" ]]; then
  echo "Warning: found no commits for this lab, so lab.json uses the current time." >&2
  updated=$(date -u +%Y-%m-%dT%H:%M:%SZ)
fi
printf '{"updated": "%s"}\n' "$updated" > "$dest/lab.json"

# Add plasticmind.com's Google Analytics to every staged page, before </head>. It
# goes in here and not in the source, so local work and copies of the source
# never report to it. The host check keeps previews of the staged files quiet too.
analytics_id=G-CZEFV7V3C1
python3 - "$dest" "$analytics_id" <<'PY'
import pathlib, sys

dest, ga = pathlib.Path(sys.argv[1]), sys.argv[2]
snippet = """<script>
if (location.hostname === 'plasticmind.com') {
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '%s');
  // Load after the page does, so analytics never competes with the lab.
  addEventListener('load', function () {
    var load = function () {
      var script = document.createElement('script');
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=%s';
      document.head.appendChild(script);
    };
    if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 2000 });
    else setTimeout(load, 0);
  });
}
</script>
""" % (ga, ga)
for page in sorted(dest.rglob("*.html")):
    html = page.read_text(encoding="utf-8")
    if "googletagmanager.com" in html:
        continue
    if "</head>" not in html:
        sys.exit(f"Error: {page} has no </head>, so analytics can't be added.")
    page.write_text(html.replace("</head>", snippet + "</head>", 1), encoding="utf-8")
PY

# The Labs page and link previews need these files.
for required in index.html preview.webp og.jpg; do
  if [[ ! -f "$dest/$required" ]]; then
    echo "Error: $required isn't staged. Add it in stage()." >&2
    exit 1
  fi
done

# Stop before publishing anything that shouldn't be public.
unsafe=$(find "$dest" \( -name node_modules -o -name .git -o -name '.env*' -o -name '*.pem' -o -name '*.key' -o -name '.dev.vars*' \) -print | head -5)
if [[ -n "$unsafe" ]]; then
  echo "Error: these staged files shouldn't be published:" >&2
  echo "$unsafe" >&2
  exit 1
fi

if ! git -C "$root" diff --quiet -- package-lock.json; then
  echo "Gradient Lab has a new release. Commit package-lock.json to keep it." >&2
fi

echo "Staged $(find "$dest" -type f | wc -l | tr -d ' ') files ($(du -sh "$dest" | cut -f1)) in .deploy/labs/$slug/:"
(cd "$dest" && find . -type f | sed 's|^\./|  |' | sort | head -40)

cd "$root"
npx -y wrangler@4.170.0 deploy "$@"

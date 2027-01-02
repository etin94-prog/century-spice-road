#!/usr/bin/env bash
# Decides which game checks a deploy must run. Prints group=true|false lines (for $GITHUB_OUTPUT).
#   tools/deploy-scope.sh <base> [head]   groups touched by the files changed from <base> to <head> (HEAD)
#   tools/deploy-scope.sh                 no known base: every group
# Each changed file belongs to one game (or, for shared art, a few). A file that belongs to no
# game (shared scripts such as wallet.js or card-motion.js, the workflow, the test server) turns
# every group on, so a change that can affect several games is still checked everywhere.
set -euo pipefail
groups=(cloverpit century splendor catan cept balatro second salon cards ww lesson lobby landlord guseulbi gambonanza ins rh dng passant insider stockdeck)
declare -A on=()
all=false
base=${1:-}
head=${2:-HEAD}
if [ -z "$base" ] || ! git cat-file -e "$base^{commit}" 2>/dev/null; then
  all=true
else
  while IFS= read -r f; do
    [ -n "$f" ] || continue
    case "$f" in
      *.md|docs/*|reports/*|research_notes/*|.gitignore|mobile-qr.png|dist/favicon.svg) ;;
      # Room and account rules on the Firebase emulator.
      firebase.json|database.rules.json|.firebaserc) on[splendor]=1; on[cept]=1; on[salon]=1; on[lobby]=1 ;;
      # Spire ships only through [spire-only] pushes, which run their own Spire check, and no
      # game check below covers it, so it never turns other games on.
      dist/spire/*|qa/spire-pages.cjs) ;;
      dist/welcome.*) on[lobby]=1 ;;
      cept-server.cjs|tools/*cept*|tools/build-new-books*) on[cept]=1 ;;
      GAMBONANZA-*) on[gambonanza]=1 ;;
      tools/rh-*) on[rh]=1 ;;
      tools/ins-*) on[ins]=1 ;;
      tools/*passant*) on[passant]=1 ;;
      tools/guild-*) on[splendor]=1 ;;
      dist/hwatu-*|tools/build-hwatu*) on[ww]=1; on[rh]=1 ;;
      # Component art: world-table art also dresses blackjack, poker and Tichu; salon's Las Vegas art
      # dresses vegas.html (the card-table group).
      dist/art/components/worldwide/*|dist/ww-component-art.*|dist/worldwide-cards.js|qa/build-worldwide-components.py) on[ww]=1; on[cards]=1 ;;
      dist/art/components/second/*|qa/build-second-components.py) on[second]=1 ;;
      dist/art/components/salon/vegas/*|dist/salon-component-art.*) on[salon]=1; on[cards]=1 ;;
      dist/art/components/salon/*|qa/build-salon-components.py|qa/salon-derive-sources/*) on[salon]=1 ;;
      dist/account-settings.js|qa/account-settings.cjs) on[rh]=1 ;;
      dist/cept*|dist/art/cept*|dist/battle-scripts/*|qa/cept*|qa/sim/*|tools/cept*|qa/stamp-cept.cjs) on[cept]=1 ;;
      # Shared stage art is named <kind>-<game>.webp and belongs to that game alone.
      dist/folio-balatro.webp|dist/guardian-balatro.webp|dist/vista-balatro.webp) on[balatro]=1 ;;
      dist/balatro*|qa/balatro*|qa/review-balatro*|tools/balatro*|tools/build-balatro*) on[balatro]=1 ;;
      dist/cloverpit*|dist/art/cloverpit*|qa/cloverpit*) on[cloverpit]=1 ;;
      dist/guseulbi*|dist/art/guseulbi*|qa/guseulbi*) on[guseulbi]=1 ;;
      dist/landlord*|qa/landlord*|tools/build-landlord*) on[landlord]=1 ;;
      dist/insider*|qa/insider*) on[insider]=1 ;;
      dist/stock_deck_building*|qa/stock_deck_building*) on[stockdeck]=1 ;;
      dist/gambonanza*|qa/gambonanza*|tools/build-gambonanza*|gambonanza-local.html) on[gambonanza]=1 ;;
      dist/ins-*|dist/ins.css|dist/inscryption*|qa/ins-*|qa/ins.mjs|tools/build-ins*|inscryption-local.html) on[ins]=1 ;;
      dist/rh-*|dist/rh.css|dist/roguehanafuda*|qa/rh-*|tools/build-rh*|roguehanafuda-local.html) on[rh]=1 ;;
      dist/gamblers*|dist/dng*|qa/dng*|tools/build-dng*|dng-local.html) on[dng]=1 ;;
      dist/passant*|qa/passant*|tools/build-passant*|passant-local.html) on[passant]=1 ;;
      dist/ww-*|dist/world-table.html|qa/ww-*|qa/qa-world*) on[ww]=1 ;;
      dist/art/worldwide/*) on[ww]=1; on[cards]=1; on[rh]=1 ;;
      dist/second*|dist/art/second*|qa/second*|qa/wallgo-*.mjs) on[second]=1 ;;
      dist/salon*|dist/art/salon/*|qa/salon*) on[salon]=1 ;;
      dist/catan*|dist/art/catan/*|dist/art/catan-*|qa/catan*|tools/catan*) on[catan]=1 ;;
      dist/board-tv*|dist/tv-pad-board*|qa/board-tv*) on[century]=1; on[splendor]=1; on[catan]=1 ;;
      dist/splendor*|dist/art/splendor*|dist/art/guild*|qa/splendor*|qa/guild*|qa/rejoin*) on[splendor]=1 ;;
      dist/expedition*|dist/combination*|dist/century-prints.js|dist/art/century/*|tools/century-art.py|dist/spice.html|dist/view.js|dist/table.js|dist/game.js|dist/cards.js|dist/strategy.js|dist/ai-worker.js|qa/rules.cjs|qa/expedition*|qa/combination*|qa/review-mobile.cjs|qa/audit-final.cjs) on[century]=1 ;;
      dist/blackjack*|dist/card-table*|dist/card-tv*|qa/card-tv*|dist/tv-pad-cards.js|dist/poker.js|dist/hula.js|dist/tichu*|dist/vegas*|qa/vegas-*|qa/poker*|qa/hula*) on[cards]=1 ;;
      dist/lesson*|qa/lesson*) on[lesson]=1 ;;
      dist/index.html) on[lobby]=1 ;;
      qa/blackjack*) on[cards]=1 ;;
      # The test server and shared test helpers serve every check.
      qa/serve.cjs|qa/ww-headless.mjs) all=true; echo "shared file, every game is checked: $f" >&2 ;;
      # Any other test or tool that the deploy never runs cannot change the site.
      qa/*|tools/*) if grep -qF "$f" .github/workflows/pages.yml; then all=true; echo "shared file, every game is checked: $f" >&2; fi ;;
      *) all=true; echo "shared file, every game is checked: $f" >&2 ;;
    esac
  done < <(git diff --name-only "$base" "$head")
fi
has(){ [ "$all" = true ] || [ -n "${on[$1]:-}" ]; }
for g in "${groups[@]}"; do
  if has "$g"; then echo "$g=true"; else echo "$g=false"; fi
done
# Lessons walk through world-table, second, salon, card, Century, Splendor and Catan games.
lesson=false
for g in lesson ww second salon cards century splendor catan; do has "$g" && lesson=true; done
echo "lessons=$lesson"
browser=false
for g in century splendor catan cept second salon cards ww lobby landlord guseulbi; do has "$g" && browser=true; done
[ "$lesson" = true ] && browser=true
echo "browser=$browser"
echo "all=$all"

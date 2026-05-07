#!/bin/bash
# ============================================================
#  setup_github.sh — Sube este backup a tu cuenta de GitHub
# ============================================================
set -e

echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║     Configuración del Backup en GitHub           ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""

# Verificar gh CLI o git
if command -v gh &>/dev/null; then
  USE_GH=true
  echo "✅ GitHub CLI detectado."
else
  USE_GH=false
  echo "ℹ️  GitHub CLI no encontrado, se usará git."
fi

# Pedir datos
read -p "👤 Tu usuario de GitHub: " GH_USER
read -p "📦 Nombre del repositorio (ej: ai-agents-backup): " REPO_NAME
REPO_NAME=${REPO_NAME:-ai-agents-backup}
read -s -p "🔑 Tu Personal Access Token de GitHub: " GH_TOKEN
echo ""

REPO_URL="https://${GH_USER}:${GH_TOKEN}@github.com/${GH_USER}/${REPO_NAME}.git"

# Crear repositorio en GitHub
echo ""
echo "🚀 Creando repositorio '${REPO_NAME}' en GitHub..."
curl -s -X POST \
  -H "Authorization: token ${GH_TOKEN}" \
  -H "Accept: application/vnd.github.v3+json" \
  https://api.github.com/user/repos \
  -d "{\"name\":\"${REPO_NAME}\",\"description\":\"Backup de agentes de IA: awesome_ai_agents + ruflo\",\"private\":false}" \
  | python3 -c "import sys,json; r=json.load(sys.stdin); print('✅ Repo creado:', r.get('html_url','(verifica en GitHub)'))" 2>/dev/null \
  || echo "⚠️  El repo puede ya existir o hubo un error. Continuando..."

# Inicializar git y subir
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

if [ ! -d ".git" ]; then
  git init
  git add .
  git commit -m "🤖 Initial backup: awesome_ai_agents + ruflo"
fi

git remote remove origin 2>/dev/null || true
git remote add origin "$REPO_URL"
git branch -M main
git push -u origin main --force

echo ""
echo "🎉 ¡Listo! Tu backup está en: https://github.com/${GH_USER}/${REPO_NAME}"

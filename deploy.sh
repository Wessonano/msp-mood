#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "📦 Installation des dépendances frontend..."
cd "$SCRIPT_DIR/frontend"
npm install

echo ""
echo "🔨 Build du frontend..."
npm run build

echo ""
echo "📦 Configuration du backend..."
cd "$SCRIPT_DIR/backend"

if [ ! -d "venv" ]; then
    python3 -m venv venv
fi
source venv/bin/activate
pip install -r requirements.txt

echo ""
echo "✅ Build terminé !"
echo "🚀 Lancement sur http://0.0.0.0:8105"
echo ""
python app.py

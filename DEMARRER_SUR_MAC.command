#!/bin/zsh
# Lance un serveur local gratuit, ouvre le navigateur puis reste actif.
cd "$(dirname "$0")" || exit 1
if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 est nécessaire. Consultez le fichier README.md."
  echo "Appuyez sur Entrée pour fermer cette fenêtre."
  read
  exit 1
fi
python3 - <<'PY'
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Timer
import webbrowser

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

httpd = ThreadingHTTPServer(('127.0.0.1', 53252), QuietHandler)
address = f'http://127.0.0.1:{httpd.server_port}/'
print('Circuit Training V1.0')
print('Application locale :', address)
print('Gardez cette fenêtre ouverte pendant votre utilisation.')
print('Appuyez sur Ctrl+C dans cette fenêtre pour arrêter.')
Timer(0.6, lambda: webbrowser.open_new_tab(address)).start()
try:
    httpd.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    httpd.server_close()
PY

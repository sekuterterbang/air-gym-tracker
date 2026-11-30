#!/usr/bin/env python3
"""Serve this extracted package on loopback only. Python 3 standard library."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser, sys, argparse
parser = argparse.ArgumentParser(description="Start Air Gym Tracker locally")
parser.add_argument("--port", type=int, default=8765)
args = parser.parse_args()
root = Path(__file__).resolve().parent
if not (root / "index.html").is_file():
    sys.exit("Extract the complete ZIP first.")
try:
    server = ThreadingHTTPServer(("127.0.0.1", args.port), partial(SimpleHTTPRequestHandler, directory=str(root)))
except OSError as e:
    sys.exit(f"Cannot start port {args.port}: {e}. If another app uses it, choose --port 8766; storage is separate for each port.")
url = f"http://127.0.0.1:{args.port}/"
print(f"Air Gym Tracker: {url}\nKeep this window open. Ctrl+C stops the local server.", flush=True)
webbrowser.open(url)
try:
    server.serve_forever()
except KeyboardInterrupt:
    print("\nStopped.")
finally:
    server.server_close()

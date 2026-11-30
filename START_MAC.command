#!/bin/bash
cd -- "$(dirname -- "$0")" || exit 1
if ! command -v python3 >/dev/null 2>&1; then echo "Python 3 is required for local mode. Use the online demo or install Python 3."; exit 1; fi
exec python3 start.py

import os
import sys

# Ensure tests run in demo mode and can import the app package.
os.environ.pop("OPENAI_API_KEY", None)
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

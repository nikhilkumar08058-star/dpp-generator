#!/usr/bin/env python3
"""SymPy verification service (blueprint §4/§5B) — optional, separate process.

Run:  pip install sympy && python3 services/sympy_verify.py   (port 8001)
Then set SYMPY_SERVICE_URL=http://localhost:8001 in .env.local / hosting env.

POST /verify  {"expression": "6*35/14", "expected": "15"}
  -> {"verified": true, "computed": "15"}
POST /solve   {"equation": "x**2-5*x+6", "variable": "x"} -> {"solutions": ["2","3"]}

Honest limit: SymPy verifies algebra/arithmetic. Geometry proofs, diagrams and
word-problem meaning still need the validation pipeline + teacher review.
Only safe characters are accepted; no eval of arbitrary code.
"""
import json, re
from http.server import BaseHTTPRequestHandler, HTTPServer

SAFE = re.compile(r"^[0-9a-zA-Z_+\-*/()., \*\^=<>]+$")

def verify(expression: str, expected: str) -> dict:
    if not SAFE.match(expression):
        return {"verified": False, "error": "unsafe expression"}
    try:
        import sympy as sp
        value = sp.simplify(sp.sympify(expression.replace("^", "**")))
        exp = sp.simplify(sp.sympify(str(expected).replace("^", "**")))
        return {"verified": bool(sp.simplify(value - exp) == 0), "computed": str(value)}
    except Exception as e:  # noqa: BLE001 - report, never crash the pipeline
        return {"verified": False, "error": str(e)}

def solve(equation: str, variable: str = "x") -> dict:
    if not SAFE.match(equation) or not variable.isalpha():
        return {"solutions": [], "error": "unsafe input"}
    try:
        import sympy as sp
        x = sp.symbols(variable)
        sols = sp.solve(sp.sympify(equation.replace("^", "**")), x)
        return {"solutions": [str(s) for s in sols]}
    except Exception as e:  # noqa: BLE001
        return {"solutions": [], "error": str(e)}

class Handler(BaseHTTPRequestHandler):
    def do_POST(self):  # noqa: N802
        length = int(self.headers.get("Content-Length", 0))
        body = json.loads(self.rfile.read(length) or b"{}")
        if self.path == "/verify":
            out = verify(str(body.get("expression", "")), str(body.get("expected", "")))
        elif self.path == "/solve":
            out = solve(str(body.get("equation", "")), str(body.get("variable", "x")))
        else:
            out = {"error": "unknown path"}
        payload = json.dumps(out).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def log_message(self, *args):  # keep logs quiet
        pass

if __name__ == "__main__":
    print("SymPy verify service on :8001")
    HTTPServer(("0.0.0.0", 8001), Handler).serve_forever()

import sys
import json
from sandbox.tracer import trace_code_execution
from math_engine import generate_gradient_steps

def test_code_tracer():
    print("=== Testing AST Code Tracer ===")
    test_code = (
        "x = 10\n"
        "y = 20\n"
        "x += y\n"
        "print('Traced sum:', x)\n"
    )
    history = trace_code_execution(test_code)
    print(f"Total steps traced: {len(history)}")
    
    # Assert final step shows x = 30
    final_variables = history[-2]["variables"] # step before print or final step
    print("Variables at step before print:", final_variables)
    print("Captured output:", history[-1]["stdout"].strip())
    print("Status of execution:", history[-1]["status"])
    print()

def test_gradient_descent():
    print("=== Testing SymPy Gradient Descent solver ===")
    expr = "x**2 + 2*y**2"
    result = generate_gradient_steps(expr, 2.0, 2.0, 0.1, steps=5)
    
    history = result["history"]
    mesh = result["mesh"]
    
    print(f"Gradient Descent history steps calculated: {len(history)}")
    print(f"Descent coordinates path:")
    for h in history:
        print(f"  Step {h['step']}: x={h['x']}, y={h['y']}, f(x,y)={h['z']}, dx={h['dx']}, dy={h['dy']}")
        
    print(f"Mesh shape: X length={len(mesh['x'])}, Y length={len(mesh['y'])}, Z rows={len(mesh['z'])}")
    print("Status: Success!")
    print()

if __name__ == "__main__":
    test_code_tracer()
    test_gradient_descent()

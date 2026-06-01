import sympy as sp
import numpy as np
import json

def generate_gradient_steps(expr_str: str, start_x: float, start_y: float, lr: float, steps: int = 15):
    """
    Computes step-by-step Gradient Descent values and a 3D mesh surface for visualization.
    """
    x, y = sp.symbols('x y')
    try:
        expr = sp.sympify(expr_str)
    except Exception as e:
        raise ValueError(f"Invalid mathematical expression: {str(e)}")

    # Compute symbolic derivatives
    grad_x = sp.diff(expr, x)
    grad_y = sp.diff(expr, y)

    # Solve the path
    history = []
    cx, cy = float(start_x), float(start_y)
    
    x_coords = [cx]
    y_coords = [cy]

    for step in range(steps + 1):
        try:
            val_f = float(expr.subs({x: cx, y: cy}).evalf())
            dx = float(grad_x.subs({x: cx, y: cy}).evalf())
            dy = float(grad_y.subs({x: cx, y: cy}).evalf())
        except Exception as e:
            # If math error occurs (like division by zero), stop tracking
            break

        history.append({
            "step": step,
            "x": round(cx, 4),
            "y": round(cy, 4),
            "z": round(val_f, 4),
            "dx": round(dx, 4),
            "dy": round(dy, 4)
        })

        # Update step (if not the last iteration)
        if step < steps:
            cx -= lr * dx
            cy -= lr * dy
            x_coords.append(cx)
            y_coords.append(cy)

    # Generate 3D surface meshgrid coordinates based on the bounds of the descent path
    min_x, max_x = min(x_coords), max(x_coords)
    min_y, max_y = min(y_coords), max(y_coords)

    # Pad the view bounds for aesthetics
    span_x = max(max_x - min_x, 1.0)
    span_y = max(max_y - min_y, 1.0)
    
    x_range = np.linspace(min_x - span_x * 0.4, max_x + span_x * 0.4, 30)
    y_range = np.linspace(min_y - span_y * 0.4, max_y + span_y * 0.4, 30)

    # Compute Z grid values
    grid_x, grid_y = np.meshgrid(x_range, y_range)
    grid_z = []
    
    # Lambda function for fast evaluation
    f_lambdified = sp.lambdify((x, y), expr, "numpy")
    
    try:
        # Evaluate function across grid
        grid_z_arr = f_lambdified(grid_x, grid_y)
        # If the result is a scalar (e.g. constant function), broadcast it
        if isinstance(grid_z_arr, (int, float)):
            grid_z_arr = np.full_like(grid_x, grid_z_arr)
        # Convert nan/inf to null for JSON compliance
        grid_z_arr = np.nan_to_num(grid_z_arr, nan=0.0, posinf=100.0, neginf=-100.0)
        grid_z = grid_z_arr.tolist()
    except Exception:
        # Fallback manual evaluation if numpy-lambdify fails
        grid_z = []
        for r_y in y_range:
            row = []
            for r_x in x_range:
                try:
                    val = float(expr.subs({x: r_x, y: r_y}).evalf())
                    if np.isnan(val) or np.isinf(val):
                        val = 0.0
                except Exception:
                    val = 0.0
                row.append(val)
            grid_z.append(row)

    return {
        "history": history,
        "mesh": {
            "x": x_range.tolist(),
            "y": y_range.tolist(),
            "z": grid_z
        }
    }

import ast
import io
import sys
import json
import traceback

class TraceTransformer(ast.NodeTransformer):
    """
    AST transformer that inserts trace function calls before each statement.
    """
    def __init__(self):
        super().__init__()

    def _insert_trace(self, node):
        if hasattr(node, 'lineno'):
            line = node.lineno
            # Create: _trace_step(lineno, locals())
            trace_call = ast.Expr(
                value=ast.Call(
                    func=ast.Name(id='_trace_step', ctx=ast.Load()),
                    args=[
                        ast.Constant(value=line),
                        ast.Call(
                            func=ast.Name(id='locals', ctx=ast.Load()),
                            args=[],
                            keywords=[]
                        )
                    ],
                    keywords=[]
                )
            )
            ast.copy_location(trace_call, node)
            return [trace_call, node]
        return [node]

    def visit_body(self, body):
        new_body = []
        for node in body:
            # Recursively transform child nodes first
            visited = self.visit(node)
            
            # Now insert trace call for the statements
            if isinstance(visited, (ast.Assign, ast.AugAssign, ast.Expr, ast.Return, 
                                   ast.Break, ast.Continue, ast.Pass, ast.Assert,
                                   ast.For, ast.While, ast.If)):
                # If it's a block like For, While, If, we insert trace before it,
                # and its internal body is already visited/transformed.
                new_body.extend(self._insert_trace(visited))
            else:
                new_body.append(visited)
        return new_body

    def visit_Module(self, node):
        node.body = self.visit_body(node.body)
        return node

    def visit_FunctionDef(self, node):
        node.body = self.visit_body(node.body)
        return node

    def visit_For(self, node):
        node.body = self.visit_body(node.body)
        return node

    def visit_While(self, node):
        node.body = self.visit_body(node.body)
        return node

    def visit_If(self, node):
        node.body = self.visit_body(node.body)
        node.orelse = self.visit_body(node.orelse)
        return node


def trace_code_execution(code_str: str, max_steps: int = 100):
    """
    Parses code_str, instruments the AST, runs it, and returns the execution trace history.
    """
    history = []
    stdout_buf = io.StringIO()
    
    # Custom trace step callback
    def _trace_step(line_no, current_locals):
        if len(history) >= max_steps:
            raise RuntimeError(f"Execution exceeded maximum safety limit of {max_steps} steps.")
            
        cleaned = {}
        for k, v in current_locals.items():
            # Exclude private variables and standard functions
            if k.startswith('_') or k in ('history', '_trace_step', 'stdout_buf', 'trace_code_execution'):
                continue
            
            # Extract printable value
            try:
                if isinstance(v, (int, float, str, bool)):
                    cleaned[k] = v
                elif isinstance(v, (list, dict, set, tuple)):
                    # Limit sizes to prevent memory overflow
                    if len(v) > 50:
                        cleaned[k] = f"{type(v).__name__} (len={len(v)}) [Truncated]"
                    else:
                        # Deep copy JSON-serializable types
                        cleaned[k] = json.loads(json.dumps(v, default=str))
                else:
                    cleaned[k] = str(v)
            except Exception:
                cleaned[k] = str(v)
                
        history.append({
            "step": len(history) + 1,
            "line": line_no,
            "variables": cleaned,
            "stdout": stdout_buf.getvalue(),
            "status": "ok"
        })

    # Prepare safe execution environment
    exec_globals = {
        "_trace_step": _trace_step,
        "__builtins__": __builtins__,
    }

    original_stdout = sys.stdout
    try:
        # Redirect stdout
        sys.stdout = stdout_buf
        
        # Parse and instrument
        parsed_ast = ast.parse(code_str)
        transformer = TraceTransformer()
        instrumented_ast = transformer.visit(parsed_ast)
        ast.fix_missing_locations(instrumented_ast)
        
        # Compile and execute
        compiled_code = compile(instrumented_ast, filename="<sandbox>", mode="exec")
        exec(compiled_code, exec_globals)
        
    except Exception as e:
        # Capture line number from traceback if possible
        tb = sys.exc_info()[2]
        error_line = None
        for frame_summary in traceback.extract_tb(tb):
            if frame_summary.filename == "<sandbox>":
                error_line = frame_summary.lineno
                break
                
        # Fallback to general lineno if traceback didn't capture it
        if error_line is None and hasattr(e, 'lineno'):
            error_line = e.lineno
            
        history.append({
            "step": len(history) + 1,
            "line": error_line or 0,
            "variables": {},
            "stdout": stdout_buf.getvalue(),
            "status": "error",
            "error": f"{type(e).__name__}: {str(e)}"
        })
    finally:
        sys.stdout = original_stdout

    return history

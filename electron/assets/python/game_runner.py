import sys
import os
import traceback
from types import ModuleType

def log(msg, error=False):
    target = sys.stderr if error else sys.stdout
    print(msg, file=target, flush=True)

log("PGZRunner: Initializing...")
log(f"PGZRunner: __name__={__name__}")
log(f"PGZRunner: sys.argv={sys.argv}")

try:
    import pgzero
    import pygame
    import serial
    import serial.tools.list_ports
    import pgzrun
    import pgzhelper
    
    # Aliasing logic for compatibility
    sys.modules['pgzhelper_rw'] = pgzhelper
    log("PGZRunner: pgzhelper aliased as pgzhelper_rw")

    from pgzero.runner import prepare_mod, run_mod
    log("PGZRunner: Core imports successful")
except Exception as e:
    log(f"PGZRunner: Import error: {e}", error=True)
    traceback.print_exc()
    sys.exit(1)

# Main Execution (No __main__ guard for bundled compatibility)
log("PGZRunner: Entering main block")
try:
    if len(sys.argv) < 2:
        log("PGZRunner: Error - No game file specified")
        log("Usage: pgzrunner <game_file.py>")
        sys.exit(1)

    game_file = os.path.abspath(sys.argv[1])
    log(f"PGZRunner: Target Game: {game_file}")
    
    if not os.path.exists(game_file):
        log(f"PGZRunner: Error - Game file not found: {game_file}", error=True)
        sys.exit(1)

    # Set working directory to game script location for assets
    game_dir = os.path.dirname(game_file)
    os.chdir(game_dir)
    if game_dir not in sys.path:
        sys.path.insert(0, game_dir)
        
    log(f"PGZRunner: Working directory set to {game_dir}")
    
    # Prepare the module (Logic from pgzero.runner.main)
    with open(game_file, 'r', encoding='utf-8') as f:
        src = f.read()

    code = compile(src, os.path.basename(game_file), 'exec', dont_inherit=True)

    name, _ = os.path.splitext(os.path.basename(game_file))
    mod = ModuleType(name)
    mod.__file__ = game_file
    mod.__name__ = name
    sys.modules[name] = mod

    # Indicate that we're running with the pgzrun runner
    sys._pgzrun = True
    
    log(f"PGZRunner: Preparing module {name}...")
    # This sets up screen, loaders, builtins
    prepare_mod(mod)
    
    # Check for handlers before execution
    log(f"PGZRunner: Handlers before exec - draw: {'draw' in mod.__dict__}")
    
    log("PGZRunner: Executing game code...")
    exec(code, mod.__dict__)
    
    # Check for handlers after execution
    has_draw = 'draw' in mod.__dict__ or hasattr(mod, 'draw')
    has_update = 'update' in mod.__dict__ or hasattr(mod, 'update')
    log(f"PGZRunner: Handlers after exec - draw: {has_draw}, update: {has_update}")
    
    log("PGZRunner: Starting Game Loop...")
    run_mod(mod)
    
    log("PGZRunner: Game finished normally")

except Exception as e:
    log(f"PGZRunner: Runtime error: {e}", error=True)
    traceback.print_exc()
    sys.exit(1)

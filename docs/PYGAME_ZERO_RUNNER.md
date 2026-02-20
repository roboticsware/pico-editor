# Pygame Zero Runner (Bundled)

To allow the Electron application to run Pygame Zero games without requiring the user to have a global Python installation with `pgzero`, we use a bundled Python executable.

## How it works
1. We use **PyInstaller** to package a small Python script (`electron/assets/python/game_runner.py`) into a standalone executable named `pgzrunner`.
2. This executable bundles `pgzero`, `pygame`, and other dependencies.
3. The Electron main process launches this `pgzrunner` executable to run the user's game code.

## Requirements for Building the Runner
- Python 3.10+
- `pgzero`
- `pgzhelper-rw`
- `pygame`
- `pyserial`
- `PyInstaller`

## How to build the runner (Manual)
Run the following command from the project root to clean old artifacts and build the runner:

```bash
# Clean first (optional but recommended for fresh builds)
npm run electron:clean-runner

# Build the runner
npm run electron:build-runner
```

The `electron:build-runner` script is configured to automatically run `electron:clean-runner` before building.
This will generate (or update) the `pgzrunner` executable in `electron/assets/bin/`.

## File Structure
- `electron/assets/python/game_runner.py`: The entry point for the bundled executor.
- `electron/assets/bin/pgzrunner`: The built executable (for macOS).
- `electron/assets/pico_controller.py`: Helper library copied to the game's temp directory to abstract Pico communication.

## Cross-Platform Consideration
Currently, the `pgzrunner` in `electron/assets/bin/` is built for **macOS**. To support Windows or Linux:
1. Run the build script on the target OS.
2. Rename/place the resulting binary in `electron/assets/bin/` accordingly (e.g., `pgzrunner.exe` for Windows).
3. Update `electron/src/ipcHandlers.ts` if specific filename extensions are needed per platform.

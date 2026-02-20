import { ipcMain, dialog, app } from 'electron';
import { findPicoDrive } from './services/firmwareService';
import * as path from 'path';
import * as fs from 'fs';

export function registerIpcHandlers() {
  ipcMain.handle('flash-firmware', async (event, arrayBuffer: ArrayBuffer, filename: string) => {
    try {
      const drivePath = await findPicoDrive();
      if (!drivePath) {
        throw new Error('RPI-RP2 drive not found');
      }

      const destPath = path.join(drivePath, filename);
      const buffer = Buffer.from(arrayBuffer);

      await fs.promises.writeFile(destPath, buffer);
      return { success: true };
    } catch (error) {
      console.error('Flash error:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('save-project-file', async (event, data: string, defaultName: string) => {
    const { canceled, filePath } = await dialog.showSaveDialog({
      title: 'Save Project',
      defaultPath: defaultName,
      filters: [
        { name: 'Pico Project', extensions: ['json'] }
      ]
    });

    if (canceled || !filePath) {
      return { canceled: true };
    }

    try {
      await fs.promises.writeFile(filePath, data, 'utf-8');
      return { success: true, filePath };
    } catch (error) {
      console.error('File save error:', error);
      return { success: false, error: error.message };
    }
  });

  let pygameProcess: any = null;

  ipcMain.handle('run-pygame', async (event, { code }: { code: string }) => {
    try {
      if (pygameProcess) {
        // Ensure previous process is killed
        try {
          pygameProcess.kill();
        } catch (e) { }
        pygameProcess = null;
      }

      const tempDir = app.getPath('temp');
      const filePath = path.join(tempDir, 'pico_pygame_game.py');

      // Copy pico_controller.py from assets
      const assetPath = app.isPackaged
        ? path.join(process.resourcesPath, 'assets', 'pico_controller.py')
        : path.join(__dirname, '../../assets/pico_controller.py');

      const libDest = path.join(tempDir, 'pico_controller.py');

      try {
        await fs.promises.copyFile(assetPath, libDest);
        console.log('Copied pico_controller.py to:', libDest);
      } catch (err) {
        console.error('Failed to copy pico_controller.py:', err);
      }

      await fs.promises.writeFile(filePath, code, 'utf-8');
      console.log('Pygame code saved to:', filePath);

      const { spawn } = await import('child_process');

      // Determine runner path
      let runnerPath: string;
      if (app.isPackaged) {
        // In production: resources/bin/pgzrunner
        runnerPath = path.join(process.resourcesPath, 'bin', 'pgzrunner');
      } else {
        // In dev: electron/assets/bin/pgzrunner
        runnerPath = path.join(__dirname, '../../assets/bin/pgzrunner');
      }

      // If it's a directory (onedir build), look for the executable inside it
      if (fs.existsSync(runnerPath) && fs.lstatSync(runnerPath).isDirectory()) {
        // On Mac, executable name matches folder name usually
        const exePath = path.join(runnerPath, 'pgzrunner');
        if (fs.existsSync(exePath)) {
          runnerPath = exePath;
        }
      }

      console.log('Spawning runner:', runnerPath);
      console.log('Script path:', filePath);
      console.log('Directory:', path.dirname(filePath));

      // Spawn the bundled executable
      pygameProcess = spawn(runnerPath, [filePath], {
        cwd: path.dirname(filePath),
        env: { ...process.env, PYTHONUNBUFFERED: '1' }
      });

      pygameProcess.stdout.on('data', (data: any) => {
        const decoded = data.toString();
        console.log(`[Pygame STDOUT]: ${decoded}`);
        event.sender.send('pygame-log', decoded);
      });

      pygameProcess.stderr.on('data', (data: any) => {
        const decoded = data.toString();
        console.error(`[Pygame STDERR]: ${decoded}`);
        event.sender.send('pygame-log', decoded);
      });

      pygameProcess.on('error', (err: any) => {
        console.error('Failed to start Pygame process:', err);
        event.sender.send('pygame-log', `Error: ${err.message}\n`);
      });

      pygameProcess.on('close', (code: any) => {
        console.log(`Pygame process closed with code ${code}`);
        event.sender.send('pygame-close', code);
        pygameProcess = null;
      });

      return { success: true };
    } catch (error) {
      console.error('Pygame launch error:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('stop-pygame', async () => {
    if (pygameProcess) {
      try {
        pygameProcess.kill();
      } catch (e) {
        console.error("Failed to kill process", e);
      }
      pygameProcess = null;
    }
    return { success: true };
  });
}
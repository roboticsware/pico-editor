import sys
import os

# Explicit imports for PyInstaller to bundle
import pgzero
import pygame
import pgzhelper
import serial
import serial.tools.list_ports
import pgzrun

# We simply invoke pgzrun's main logic
from pgzero.runner import main

if __name__ == "__main__":
    # When running as a PyInstaller bundle, we need to ensure local modules can be found
    # The user script will be in a temp directory, and it might import 'pico_controller'
    # which is also in that temp directory.
    # Python adds the script's directory to sys.path automatically, so imports should work.
    
    # Check if a file argument is provided
    if len(sys.argv) < 2:
        print("Usage: pgzrunner <game_file.py>")
        sys.exit(1)

    print(f"Starting Game: {sys.argv[1]}")
    
    # Let pgzrun handle the rest
    main()

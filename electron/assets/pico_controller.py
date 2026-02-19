import serial
import serial.tools.list_ports
import threading
import time

class PicoController:
    def __init__(self):
        self.ser = None
        self.state = {}
        self.analogs = {}
        self.lock = threading.Lock()
        self.running = True
        self.connect()

    def connect(self):
        ports = serial.tools.list_ports.comports()
        for port in ports:
            # Raspberry Pi Pico VID
            if port.vid == 0x2e8a:
                try:
                    self.ser = serial.Serial(port.device, 115200, timeout=0.1)
                    print(f"Connected to Pico at {port.device}")
                    self.thread = threading.Thread(target=self._read_loop, daemon=True)
                    self.thread.start()
                    return
                except Exception as e:
                    print(f"Failed to connect: {e}")
        print("Pico not found")

    def _read_loop(self):
        while self.running and self.ser and self.ser.is_open:
            try:
                line = self.ser.readline().decode('utf-8').strip()
                if line:
                    self._parse_line(line)
            except Exception:
                break

    def _parse_line(self, line):
        # Expected format: "button:a:1" or "press:a"
        # We try to be flexible. 
        # "a:1", "x:512"
        try:
            parts = line.split(':')
            if len(parts) >= 2:
                key = parts[0].strip()
                val = parts[1].strip()
                
                with self.lock:
                    if val.isdigit():
                        int_val = int(val)
                        if int_val == 0 or int_val == 1:
                             # Treat as button if 0/1, but might be analog 0/1?? 
                             # Let's check key name? 
                             # 'a', 'b' -> button. 'x', 'y' -> analog?
                             if key in ['a', 'b', 'up', 'down', 'left', 'right', 'space', 'enter']:
                                 self.state[key] = (int_val == 1)
                             else:
                                 self.analogs[key] = int_val
                        else:
                             self.analogs[key] = int_val
                    else:
                        # "pressed" / "released"
                        if val == 'pressed':
                            self.state[key] = True
                        elif val == 'released':
                            self.state[key] = False
        except:
            pass

    def is_pressed(self, btn):
        with self.lock:
            return self.state.get(btn, False)

    def read_analog(self, pin):
        with self.lock:
            return self.analogs.get(str(pin), 0)

pico = PicoController()

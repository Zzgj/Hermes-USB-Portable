import importlib.util
from pathlib import Path
import struct
import unittest

spec=importlib.util.spec_from_file_location('desktop_builder',Path(__file__).resolve().parents[1]/'scripts/build-desktop-package.py')
assert spec is not None and spec.loader is not None
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)

class DesktopPackageTests(unittest.TestCase):
    def image(self):
        data=bytearray(256);data[:2]=b'MZ';struct.pack_into('<I',data,60,80)
        data[80:84]=b'PE\0\0';struct.pack_into('<H',data,84,0x8664)
        struct.pack_into('<H',data,104,0x20b);struct.pack_into('<H',data,172,2)
        return data
    def test_x64_gui_header(self):
        module.verify_pe(self.image())
    def test_console_or_wrong_machine_rejected(self):
        for offset,value in [(172,3),(84,0x14c),(104,0x10b)]:
            data=self.image();struct.pack_into('<H',data,offset,value)
            with self.assertRaisesRegex(ValueError,'DESKTOP_WINDOWS_X64_GUI_REQUIRED'):module.verify_pe(data)
    def test_missing_and_out_of_bounds_header(self):
        for data in [b'',b'not-an-exe',self.image()[:128]]:
            with self.assertRaises(ValueError):module.verify_pe(data)
        data=self.image();struct.pack_into('<I',data,60,0xffffffff)
        with self.assertRaises(ValueError):module.verify_pe(data)

if __name__=='__main__':unittest.main()

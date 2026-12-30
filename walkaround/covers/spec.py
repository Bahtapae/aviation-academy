import importlib, os
from base import V
for n in range(1, 13):
    if os.path.exists(f'/root/bl/spec{n}.py'): importlib.import_module(f'spec{n}')

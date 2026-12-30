"""Shared by the browser checks: the four screen formats and a browser that draws with the graphics chip."""
from contextlib import contextmanager
from typing import Iterator

from playwright.sync_api import Browser, sync_playwright

FORMATS = {'phone-up': (390, 844), 'phone-side': (844, 390), 'tablet-up': (820, 1180), 'tablet-side': (1180, 820)}


@contextmanager
def browser() -> Iterator[Browser]:
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chromium', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
        try:
            yield b
        finally:
            b.close()

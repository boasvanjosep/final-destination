# Final Destination - Auto-Hijack Cyber Terminal Prank

A lightweight, static retro cyber terminal hijack prank built with pure HTML5, CSS3, and Vanilla JavaScript (zero external dependencies).

## Experience Flow (~4.8 Seconds)

1. Immediately on page open, the terminal launches an automated remote-hijack simulation across five stages (`access`, `scan`, `breach`, `decrypt`, `download`) with live auto-typing, animated hexadecimal memory dump, 5x3 firewall node breach animation, and telemetry spikes.
2. At 100% progress, the screen briefly freezes and glitches into a punchline reveal (`ACCESS GRANTED.` / `Tenang, laptop kamu aman! Kamu cuma kena prank.` / `MEMBUKA REKAP NILAI...`).
3. After a short countdown (~1.45s), the page automatically redirects to the configured Google Sheets URL, with a `[ BUKA REKAP NILAI ]` fallback button and `[ REPLAY PRANK ]` option.

Add `?noredirect=1` to the URL when previewing without automatic redirection.

## Configuration

Edit `window.PRANK_CONFIG` inside `js/config.js` to customize `destinationUrl`, timing values, stage logs, or reveal copy.

## Disclaimer

This website is purely a harmless visual prank simulation. It performs no real system access, network scanning, or file extraction.

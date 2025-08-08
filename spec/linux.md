# Linux Compatibility Spec

This document outlines the path to Linux support for Claude Cost Alerts.

- Notifications: use `notify-send` when available.
- Audio: future support via ALSA or PulseAudio.
- Service management: run as a `systemd` service with a dedicated unit file (future).

Current minimal implementation attempts to call `notify-send` and falls back to console messages.
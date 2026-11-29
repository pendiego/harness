---
name: re-triage-and-capture
description: "Use for static binary triage without a debugger (Ghidra headless anchor decompile, Electron asar, Rust/Go/AutoIt, protobuf recovery) and for WebSocket or WebRTC capture via raw CDP."
---

# RE triage and web capture

Merged from: static-re-triage cdp-webrtc-capture. Each section below keeps one source skill in full.

## Source: static-re-triage


### Static reverse-engineering triage

#### Ghidra headless (anchor method)
- Run `analyzeHeadless <proj_dir> <proj> -import <file> -postScript <script> -process <name> -noanalysis -readOnly`. Use `-noanalysis` when only xrefs and strings are needed.
- Large files (20 MB or more): `GHIDRA_HEADLESS_MAXMEM=12G`.
- Ghidra 12.2 needs Java 25.
- Method: find an anchor string, follow its xref to the function, decompile that function. Start with unique messages and paths.
- Rust `.rs` panic-location strings expose source paths and function names.
- Rust short literal compares lower to SSE constants. Example: `0x6964672d796e6564` is the ASCII "deny-gdi".
- N-API: `napi_get_named_property` calls reveal JS option keys.

#### Electron / asar
- asar header: u32 at offset 4 = header size; u32 at offset 12 = JSON length; JSON starts at 16; file data base = 8 + header size.
- Extract with `npx @electron/asar extract app.asar out/` when available, or parse the header directly.
- Grep bundles for IPC channel names and native module method names (`IPCEvents`, `DiscordNative`).

#### Strings
- ASCII: `[ -~]{5,}`. UTF-16LE: `strings -el` or a regex over `\x00`-separated pairs.
- Filter Rust `.rs` paths and MSVC mangled names to find app-owned strings.

#### AutoIt compiled EXE
- Marker `AU3!EA06` sits in RT_RCDATA resource `SCRIPT`. Extract the script with `autoit-ripper`.
- APIs imported by the executable belong to the AutoIt runtime, not the app.

#### Go protobuf in DLL/binary
- Search for the pattern `\x0a<len><name>.proto\x12` to find serialized `FileDescriptorProto` blobs.
- Decode with protobufjs `descriptor` types. Expect oneof name mangling; check field numbers, not names.

#### Reporting discipline
- Present code is not proof of a used path. Show call sites or runtime evidence.
- Injection attempt is not capture success.
- Label static-only findings. Mark unverified claims [INFERENCE]. Include SHA-256 of the analysed file.

## Source: cdp-webrtc-capture


### WebSocket / WebRTC capture via raw CDP

#### Launch
```
chrome --headless=new --remote-debugging-port=P --remote-allow-origins=* \
  --user-data-dir=<unique-dir> --no-first-run --use-fake-ui-for-media-stream \
  --autoplay-policy=no-user-gesture-required
```
- Pass exactly one URL on the command line. Two URLs make Chrome exit with code 13.
- Open `about:blank`, then navigate via CDP `Page.navigate`.
- Poll `http://127.0.0.1:P/json` until the page target appears.

#### Hooks
- `Page.addScriptToEvaluateOnNewDocument` to wrap `WebSocket` and `RTCPeerConnection` before page scripts run. Record frames and SDP/ICE events into `window.__rec`.
- Keep `rec.pc` references so `getStats()` works later.
- `getStats()` gives `codecId`, `encoderImplementation`, and candidate pair types (host/srflx/relay).

#### Driving the page
- Use `Input.dispatchMouseEvent` for user gestures (clicks needed for permissions or play).
- React-controlled inputs: set value through the native prototype setter, then dispatch `input`.
- Some sites refuse "HeadlessChrome" in UA. Use `Emulation.setUserAgentOverride` to strip "Headless".

#### Media caveat
- `--use-fake-device-for-media-stream` yields a green test pattern. It measures codec and network only, not real camera quality.

#### Reporting
- Label what was observed (frames, stats) vs inferred. Injection attempt is not a successful capture; confirm frame counts before claiming capture.
- Close the browser and delete the temp user-data-dir when done.


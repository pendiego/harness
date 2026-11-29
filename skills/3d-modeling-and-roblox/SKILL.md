---
name: 3d-modeling-and-roblox
description: "Use for 3D mesh work (topology, UVs, retopo, LOD, baking, export), Blender FBX export for Roblox Studio (scale, pivot, axes), and Roblox Studio edits and playtests via the Studio MCP."
---

# 3D modeling and Roblox export

Merged from: 3d-modeling-guide blender-fbx-roblox-export roblox-studio-mcp-workflow. Each section below keeps one source skill in full.

## Source: 3d-modeling-guide


### 3D Modeling Guide

Merged from 3d-modeling and modeling. Ground rule: game/real-time and film/pre-rendered have different budgets. Decide the target first.

#### Hard rules (production)
- Apply scale and rotation before export. Unapplied scale (e.g. FBX at 0.01) breaks baking and physics.
- Quads for anything that deforms. Triangles are fine on static hard surface if placed on purpose.
- No n-gons in final production geometry.
- Boolean result needs cleanup? The boolean approach was wrong. Prefer non-destructive modifiers.
- Recalculate normals after mirroring; inverted normals show up in shading.
- Check for non-manifold edges and floating vertices. They are invisible in the viewport and break physics and export.
- A clean 5k-tri mesh beats a messy 3k-tri mesh.
- Texel density must be consistent across the asset set. Inconsistent density fails QA.
- UV islands follow the silhouette, not arbitrary cuts. Automatic unwrap is fine for prototypes only. Substance can't fix bad UVs.
- Sometimes box modeling beats ZBrush. Use the faster tool.

#### Geometry and coordinates
- Vertices, edges, faces (tris, quads, n-gons), normals (face direction), topology (flow).
- Spaces: world, local (object), view (camera), screen (2D).
- Workflows: box modeling, sculpting, NURBS, procedural, photogrammetry.

#### Hard surface vs organic
- **Hard surface** (vehicles, weapons, architecture, props): bevels, chamfers, inset, booleans (clean up after). Keep quads, supporting edges, no n-gons.
- **Organic** (characters, creatures, plants): sculpt (dynamesh/remesh), retopo, edge flow that follows anatomy and deformation.

#### Subdivision and edge flow
- Catmull-Clark (standard), Loop (alternative). Smooth shading smooths normals; creases mark sharp edges; edge weights control subdiv strength per edge.
- Edge loops, supporting edges (prevent pinching), poles (3 or 5+ edges). Place poles away from deformation.
- Even edge distribution, quad-based topology, no dense/sparse patches.
- Joints: concentrate loops around them. Face: flow follows facial muscles. Bending areas need extra geometry. Non-deforming areas stay low poly.

#### Sculpting
- Order: primary forms (silhouette), secondary (major features), tertiary (fine detail and texture).
- Tools: standard, clay strips, crease, smooth, inflate, pinch, flatten. Dynamesh for free topology; remesh to retopologize.
- Practice: large to small; keep reference visible; use symmetry for bilateral forms; check silhouette from several angles; test deformation.

#### UV
- Unwrap cleanly: minimize distortion, hide seams on less visible surfaces, keep texel density consistent, pack islands efficiently.
- Extra UV sets for lightmaps and baking.
- Common issues: stretched or compressed UVs, visible seams, overlapping UVs, poor packing, missing UV maps.

#### Real-time (games, VR, AR)
- Polygon budget set by hardware. LOD levels for distance. Atlas textures to cut draw calls. Minimize material count. Check the platform target (mobile, console, PC).
- Bake high-poly detail into normal maps; add AO and curvature maps for materials; use displacement only for large-scale detail.

#### Pre-rendered (film, animation)
- High detail within reason. Displacement for fine detail. High subdivision levels. Multiple material layers and passes. Quality over performance.

#### LOD, baking, export
- LOD: standardize texel density and naming per LOD before producing all levels. Redo the whole pipeline if density drifts.
- Baking: high-to-low transfers normals, AO, curvature.
- Export: FBX or glTF with scale applied and correct units. Test units on import in the target engine (Unity, Unreal, Godot).
- Units: model in the scene's unit system from the start. Mismatch shows up as scale errors on export.

#### Diagnosis checklist
- N-gons, non-manifold edges, floating verts, duplicate geometry, inverted normals.
- Scale: mixed objects, wrong units, unapplied transforms on export.
- Proportion: check against reference before detailing.
- Deformation: test a joint bend or blend shape before locking topology. Rigger adding facial blend shapes is the usual stress test.

## Source: blender-fbx-roblox-export


### Blender to Roblox FBX export

#### Scale and pivot
- Roblox importer scale is 100x. Apply transforms in Blender before export (Ctrl+A > All Transforms).
- Set the origin to the intended pivot (PivotOffset) before export; Roblox keeps it on import.
- Hierarchy: `Model > MeshPart`. Name meshes meaningfully; Studio uses names as instance names.

#### Axis mapping
- Roblox (x, y, z) = Blender (x, z, -y). Check the FBX axis settings in the exporter against this mapping before a bulk run.

#### Vertex colours
- The vertex colour layer must be named `Col` to be read by the importer.

#### Export checklist
1. Triangulate meshes whose n-gons break normals.
2. Export FBX with "Apply Scalings: FBX All" when the 100x scale above is applied.
3. Import one test model into an empty baseplate in Studio; check size, pivot, and colours before bulk.

#### Bulk import
- Import in batches. Check each batch's MeshPart count and pivot offsets.
- Prefer the MCP import path over driving Studio UI through accessibility APIs.

## Source: roblox-studio-mcp-workflow


### Roblox Studio MCP workflow

#### Session setup
- List studios first. `studio_id` is unstable across restarts; refresh it before each batch.
- `datamodel_type`: `Edit`, `Client`, or `Server`. Pick the one that owns the state you check.
- Stop Play before Edit calls. Edits during Play are lost or rejected.

#### Reading and editing
- `script_read` takes a `target_file` dot path (for example `Workspace.Model.Script`).
- Long-string install: send the Luau through `execute_luau` in chunks. Avoid giant single payloads.
- `multi_edit` gotchas: edits apply in order; a failed hunk aborts the rest. Re-read before retrying.
- `loadstring` is unavailable in this environment. Do not depend on it.
- Lighting defaults get reset by some installs. Re-check `Lighting` after install.

#### Input and UI
- `user_mouse_input` coordinates: screen_capture has an offset of about 58 px. Calibrate on a known button.
- UI gotchas: resize-sensitive frames; verify with a screenshot before clicking.

#### ProximityPrompt checks
- `fireproximityprompt` returns nil in Studio. Do not use it as a success signal.
- Line-of-sight: the prompt needs an unobstructed ray. Test from the character's real position.

#### Playtest verification
- Use Studio-only QA hooks (BindableEvents or attributes) for state checks. Remove them before publish.
- Check server state through `Server` datamodel, client state through `Client`.
- Kick reasons and captures: read the server output and console, not the client.

#### Console triage
- Pull the output log after each playtest. Group errors by first stack frame.
- Audio: check `Sound.Volume`, `SoundGroup` ducking and `PlaybackLoudness` during Play, not in Edit.

#### Cross-platform
- The Luau CLI (`luau-compile`) can syntax-check scripts before install. Install path varies per OS.


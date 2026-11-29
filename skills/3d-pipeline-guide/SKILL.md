---
name: 3d-pipeline-guide
description: "Use for Blender and bpy/bmesh procedural modeling, rigging, UV/PBR texturing, animation principles, LOD/texture optimization, Unity/Omniverse import, VRM/VRoid avatars. Topology: 3d-modeling-and-roblox."
---

# 3D Pipeline Guide

Merged from blender, blender-3d-modeling, rigging, texturing, animation, asset-optimization, unity, omniverse, vroid.

Scope: tools, rigs, textures, animation, optimization, engine import, avatars. Mesh topology, edge flow, retopology, hard-surface vs organic, sculpting theory, UV hygiene (texel density, seams, islands), and general export hygiene live in `3d-modeling-and-roblox`. Read it first for those.

---

## 1. Blender interface and workflows

### Workspace layout
- **3D Viewport**: main viewport for modeling and scene manipulation
- **Outliner**: hierarchical view of scene objects
- **Properties Panel**: object, modifier, and material properties
- **Timeline**: animation timeline and playback controls
- **Graph Editor**: animation curve editing
- **UV Editor**: UV mapping and texture editing
- **Shader Editor**: node-based material and shader creation

### Navigation
- **Orbit**: middle mouse button
- **Pan**: Shift + middle mouse button
- **Zoom**: scroll wheel
- **Numpad views**: 1 (front), 3 (right), 7 (top), 5 (orthographic/perspective)
- **Frame Selected**: Period (.)
- **Frame All**: Home

### Object modes
- **Object Mode**: manipulate entire objects
- **Edit Mode**: edit mesh geometry
- **Sculpt Mode**: digital sculpting
- **Vertex Paint**: paint vertex colors
- **Weight Paint**: paint vertex weights for rigging
- **Texture Paint**: paint textures directly on model
- **Pose Mode**: animate rigged characters

---

## 2. Blender modeling tools (GUI)

### Primitives
- **Mesh**: Cube, Sphere, Cylinder, Cone, Torus, Plane, Monkey
- **Curves**: Bezier, NURBS curves
- **Surfaces**: NURBS surfaces
- **Metaballs**: organic blobby shapes

### Edit Mode tools
- **Extrude (E)**: extrude faces, edges, or vertices
- **Inset (I)**: create inset faces
- **Bevel (Ctrl+B)**: bevel edges
- **Loop Cut (Ctrl+R)**: add edge loops
- **Knife Tool (K)**: cut custom geometry
- **Bridge Edge Loops**: connect edge loops
- **Merge (Alt+M)**: merge vertices
- **Dissolve (X)**: remove geometry while maintaining shape

### Modifiers (GUI)
- **Subdivision Surface**: smooth subdivision
- **Mirror**: mirror geometry across axis
- **Array**: duplicate geometry in patterns
- **Boolean**: combine, subtract, or intersect meshes
- **Decimate**: reduce polygon count
- **Remesh**: retopologize mesh
- **Shrinkwrap**: project mesh onto target surface
- **Solidify**: add thickness to surfaces

### Sculpt Mode (summary)
- **Brushes**: Draw, Clay Strips, Crease, Smooth, Inflate
- **Dyntopo**: dynamic topology for sculpting
- **Multiresolution**: subdivision sculpting
- **Masking**: protect areas from sculpting
- **Falloff**: control brush influence
- **Stroke settings**: spacing, jitter, smoothing

### Retopology (cross-reference)
Tools named in the sources: Shrinkwrap modifier, Snap to Face, Poly Build, Bsurface (add-on), Quad Remesher (add-on). Method and topology rules: `3d-modeling-and-roblox`.

### Grease Pencil
- **2D drawing**: draw 2D strokes in 3D space
- **Modes**: Object Mode (manipulate), Edit Mode (stroke points), Draw Mode (new strokes), Sculpt Mode (stroke thickness), Vertex Paint (stroke colors)
- **Materials**: assign materials to strokes

### Blender animation tools
- **Keyframing**: insert keyframes (I)
- **Timeline**: scrub and playback
- **Dope Sheet**: overview of keyframes
- **Graph Editor**: fine-tune curves
- **NLA Editor**: non-linear animation editing
- **Action Editor**: edit animation actions

---

## 3. Procedural modeling with Python (bpy / bmesh)

Requirements: Blender 3.0+ with the `bpy` module. Run scripts with:

```
blender --background --python script.py
```

Tags: blender, 3d-modeling, procedural, bmesh, geometry. Category: design. License: Apache-2.0. Version 1.0.0 (author: terminal-skills).

### 3.1 Mesh from raw vertex data

```python
import bpy

vertices = [
    (-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0),  # bottom
    (-1, -1, 2), (1, -1, 2), (1, 1, 2), (-1, 1, 2),   # top
]
faces = [
    (0, 1, 2, 3),  # bottom
    (4, 5, 6, 7),  # top
    (0, 1, 5, 4),  # front
    (2, 3, 7, 6),  # back
    (0, 3, 7, 4),  # left
    (1, 2, 6, 5),  # right
]

mesh = bpy.data.meshes.new("CustomBox")
mesh.from_pydata(vertices, [], faces)
mesh.update()

obj = bpy.data.objects.new("CustomBox", mesh)
bpy.context.collection.objects.link(obj)
```

`from_pydata(vertices, edges, faces)` is the primary way to build meshes. Pass `[]` for edges or faces if not needed.

### 3.2 bmesh for advanced editing

```python
import bpy
import bmesh

# Create from scratch
bm = bmesh.new()

# Or edit an existing mesh
obj = bpy.context.active_object
bm = bmesh.new()
bm.from_mesh(obj.data)

# Add geometry
v1 = bm.verts.new((0, 0, 0))
v2 = bm.verts.new((1, 0, 0))
v3 = bm.verts.new((1, 1, 0))
v4 = bm.verts.new((0, 1, 0))
bm.faces.new((v1, v2, v3, v4))

# Common operations
bmesh.ops.extrude_face_region(bm, geom=bm.faces[:])
bmesh.ops.translate(bm, vec=(0, 0, 1), verts=[v for v in bm.verts if v.select])
bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=2)

# Write back to mesh
bm.to_mesh(obj.data)
bm.free()
obj.data.update()
```

Always call `bm.free()` when done to release memory.

### 3.3 Modifiers from code

```python
import bpy

obj = bpy.context.active_object

# Subdivision Surface
sub = obj.modifiers.new(name="Subdivision", type='SUBSURF')
sub.levels = 2
sub.render_levels = 3

# Mirror
mirror = obj.modifiers.new(name="Mirror", type='MIRROR')
mirror.use_axis = (True, False, False)
mirror.use_clip = True

# Array
array = obj.modifiers.new(name="Array", type='ARRAY')
array.count = 5
array.relative_offset_displace = (1.1, 0, 0)

# Boolean
bool_mod = obj.modifiers.new(name="Boolean", type='BOOLEAN')
bool_mod.operation = 'DIFFERENCE'
bool_mod.object = bpy.data.objects["Cutter"]

# Solidify
solid = obj.modifiers.new(name="Solidify", type='SOLIDIFY')
solid.thickness = 0.1

# Bevel
bevel = obj.modifiers.new(name="Bevel", type='BEVEL')
bevel.width = 0.05
bevel.segments = 3

# Apply a modifier permanently
bpy.context.view_layer.objects.active = obj
bpy.ops.object.modifier_apply(modifier="Subdivision")
```

Modifier apply requires the object to be active and selected.

### 3.4 Curves and surfaces from code

```python
import bpy
import math

# Create a bezier curve
curve_data = bpy.data.curves.new("MyCurve", type='CURVE')
curve_data.dimensions = '3D'
curve_data.resolution_u = 24

spline = curve_data.splines.new('BEZIER')
spline.bezier_points.add(3)  # 4 points total (1 default + 3 added)

coords = [(0, 0, 0), (1, 1, 0), (2, 0, 1), (3, 1, 1)]
for i, (x, y, z) in enumerate(coords):
    pt = spline.bezier_points[i]
    pt.co = (x, y, z)
    pt.handle_type_left = 'AUTO'
    pt.handle_type_right = 'AUTO'

# Add depth to make it a tube
curve_data.bevel_depth = 0.1
curve_data.bevel_resolution = 4

obj = bpy.data.objects.new("MyCurve", curve_data)
bpy.context.collection.objects.link(obj)

# Create a NURBS circle
bpy.ops.curve.primitive_nurbs_circle_add(radius=2)
circle = bpy.context.active_object
circle.data.bevel_depth = 0.05
```

### 3.5 Procedural patterns

**Grid of objects:**
```python
import bpy

rows, cols = 10, 10
spacing = 2.5

for i in range(rows):
    for j in range(cols):
        bpy.ops.mesh.primitive_cube_add(
            size=1,
            location=(i * spacing, j * spacing, 0)
        )
        obj = bpy.context.active_object
        obj.name = f"Grid_{i}_{j}"
```

**Circular array:**
```python
import bpy
import math

count = 12
radius = 5

for i in range(count):
    angle = (2 * math.pi * i) / count
    x = radius * math.cos(angle)
    y = radius * math.sin(angle)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.3, depth=2, location=(x, y, 0))
    obj = bpy.context.active_object
    obj.rotation_euler.z = angle
```

**Terrain from heightmap:**
```python
import bpy
import bmesh
import math
import random

size = 20
res = 50

bm = bmesh.new()
verts = []
for i in range(res):
    row = []
    for j in range(res):
        x = (i / res - 0.5) * size
        y = (j / res - 0.5) * size
        z = math.sin(x * 0.5) * math.cos(y * 0.5) * 2 + random.uniform(-0.2, 0.2)
        row.append(bm.verts.new((x, y, z)))
    verts.append(row)

for i in range(res - 1):
    for j in range(res - 1):
        bm.faces.new((verts[i][j], verts[i+1][j], verts[i+1][j+1], verts[i][j+1]))

mesh = bpy.data.meshes.new("Terrain")
bm.to_mesh(mesh)
bm.free()

obj = bpy.data.objects.new("Terrain", mesh)
bpy.context.collection.objects.link(obj)

# Smooth the terrain
sub = obj.modifiers.new("Smooth", 'SUBSURF')
sub.levels = 1
```

### 3.6 Materials per face

```python
import bpy
import bmesh

obj = bpy.context.active_object

# Create materials
mat_red = bpy.data.materials.new("Red")
mat_red.diffuse_color = (1, 0, 0, 1)
mat_blue = bpy.data.materials.new("Blue")
mat_blue.diffuse_color = (0, 0, 1, 1)

obj.data.materials.append(mat_red)   # index 0
obj.data.materials.append(mat_blue)  # index 1

# Assign by face index
for i, poly in enumerate(obj.data.polygons):
    poly.material_index = 0 if i % 2 == 0 else 1
```

### 3.7 Example: parametric spiral staircase

Request: "Generate a spiral staircase with 20 steps."

```python
import bpy
import math

def create_spiral_staircase(steps=20, radius=3, height=6, step_width=1.5):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()

    step_height = height / steps
    angle_per_step = (2 * math.pi) / steps

    for i in range(steps):
        angle = i * angle_per_step
        x = radius * math.cos(angle)
        y = radius * math.sin(angle)
        z = i * step_height

        bpy.ops.mesh.primitive_cube_add(
            size=1,
            location=(x, y, z),
            scale=(step_width, 0.4, step_height * 0.8)
        )
        step = bpy.context.active_object
        step.rotation_euler.z = angle
        step.name = f"Step_{i+1:02d}"

    # Add central column
    bpy.ops.mesh.primitive_cylinder_add(
        radius=0.2, depth=height, location=(0, 0, height / 2)
    )
    bpy.context.active_object.name = "CentralColumn"

create_spiral_staircase(steps=20)
bpy.ops.wm.save_as_mainfile(filepath="/tmp/staircase.blend")
```

### 3.8 Example: flat honeycomb panel

Request: "Create a flat honeycomb pattern panel."

```python
import bpy
import bmesh
import math

def create_hexagon(bm, cx, cy, radius):
    verts = []
    for i in range(6):
        angle = math.radians(60 * i + 30)
        x = cx + radius * math.cos(angle)
        y = cy + radius * math.sin(angle)
        verts.append(bm.verts.new((x, y, 0)))
    bm.faces.new(verts)

radius = 0.5
rows, cols = 8, 10
bm = bmesh.new()

for row in range(rows):
    for col in range(cols):
        cx = col * radius * 1.75
        cy = row * radius * 1.52
        if col % 2 == 1:
            cy += radius * 0.76
        create_hexagon(bm, cx, cy, radius * 0.9)

mesh = bpy.data.meshes.new("Honeycomb")
bm.to_mesh(mesh)
bm.free()

obj = bpy.data.objects.new("Honeycomb", mesh)
bpy.context.collection.objects.link(obj)

# Add thickness
solid = obj.modifiers.new("Solidify", 'SOLIDIFY')
solid.thickness = 0.1
```

### 3.9 Procedural guidelines
- Use `from_pydata()` for simple static meshes. Use bmesh when building with operations like extrude, subdivide, or per-face manipulation.
- Always call `mesh.update()` after `from_pydata()` and `bm.free()` after bmesh operations.
- Modifier apply via `bpy.ops.object.modifier_apply()`: object must be active and selected.
- For large procedural meshes (10k+ faces), prefer bmesh over repeated `bpy.ops` calls; operators carry per-call overhead.
- Link new objects with `bpy.context.collection.objects.link(obj)`. Unlinked objects do not appear in the scene.
- Blender is Z-up. Keep this in mind when importing from Y-up systems (most game engines).
- Smooth shading: `bpy.ops.object.shade_smooth()` or per-face `polygon.use_smooth = True`.
- Test procedural scripts with small counts first, then scale up. A 100x100 grid with subdivision modifiers can freeze Blender.

---

## 4. Blender export pipelines

### General export settings (FBX)
- File > Export > FBX
- **Scale**: 1.00 for Unity, 0.01 for Unreal
- **Forward axis**: -Z forward for Unity, -X forward for Unreal
- **Up axis**: the general list says Y up for both engines; the Unreal section says Z up. Source conflict. Confirm the Up setting against the target engine's import before export.
- **Apply transforms**: apply scale, rotation, location before export (Ctrl+A > Apply > Scale, Rotation, Location)
- **Include Selected**: export only selected objects

### Unity export
- Scale 1.00 (Unity uses meters)
- Forward -Z, Up Y
- Apply transforms (Ctrl+A > Scale, Rotation, Location)
- Export selected only if needed

### Unreal export
- Scale 0.01 (Unreal uses centimeters)
- Forward -X, Up Z (see conflict note above)
- Apply transforms (Ctrl+A > Scale, Rotation, Location)
- Export selected only if needed

### Common export issues
- **Scale mismatch**: use the correct factor for the target engine
- **Rotation issues**: check forward and up axes
- **Materials**: may need to be recreated in the target engine
- **Animation**: bake and export animations explicitly
- **Texture paths**: use relative paths

---

## 5. Rigging

### 5.1 Joint placement and hierarchy
- **Placement**: follow anatomical structure; position joints for deformation; orient for correct rotation axes; logical parent-child hierarchy; consistent, descriptive names; maintain proper scale and proportions
- **Joint types**: ball (3 DOF: shoulder, hip), hinge (1 DOF: elbow, knee), universal (2 DOF: wrist, ankle)
- **Root joint**: base of the hierarchy. **End joints**: fingertips, toes
- **Hierarchy regions**: Root (hips, pelvis), Spine (pelvis to neck), Limbs (shoulder/elbow/hand, hip/knee/foot), Head (head and facial joints), Fingers, Toes

### 5.2 IK and FK
- **IK**: solvers calculate joint positions from the end effector. Handles control IK chains. Pole vectors control chain orientation. IK constraints limit movement. Applications: legs, arms, spine, fingers.
- **FK**: rotate joints directly; parent-child chains. Applications: spine, fingers, toes, tail. Advantages: intuitive, predictable, easy to animate. Disadvantage: time-consuming for complex poses.
- **IK/FK switching**: blend controls; match IK to FK; match FK to IK; seamless transitions; plan IK/FK usage in the animation.

### 5.3 Facial rigging and blendshapes
- **Blendshapes / shape keys**: expressions, phonemes (lip sync), eye shapes, brow shapes, mouth shapes; expression targets
- **Techniques**: joint-based, blendshape-based, hybrid, morph targets (alternative), bone-driven (bones drive blendshapes)
- **Eyes**: eye joints; eye controls for direction; eyelid rigging; pupil rigging (dilation); eye constraints to limit natural range

### 5.4 Constraints
- **Types**: Parent, Orient, Point, Aim, Scale, Geometry
- **Applications**: IK controls, FK controls, space switching, follow-through, secondary motion
- **Best practices**: order constraints for predictable results; use weights for blending; limit influence; optimize for performance; remove unnecessary constraints

### 5.5 Weight painting
- **Basics**: vertex groups per bone; weights 0-1; influence control; normalize; smooth; mirror across symmetry
- **Tools**: Weight brush, Smooth, Blur, Add, Subtract, Normalize
- **Best practices**: concentrate weight around joints; follow natural deformation paths; distribute evenly; limit weight to appropriate areas; test with animation

### 5.6 Blender rigging
- **Armature**: bone creation and editing (position, rotation, scale); bone layers and bone groups for organization; bone collections (Blender 4.0+); IK constraints
- **Rigging tools**: Rigify (auto-rig), Auto-Rig Pro (commercial add-on), Human Meta-Rig (humanoid template), constraints (IK, Copy Rotation, Limit Rotation, etc.)
- **Weight paint mode**: brush size, strength, falloff; weight tools (normalize, blur, smooth); vertex groups; mirror weights; weight gradient for smooth transitions

### 5.7 Rig export
- **Formats**: FBX (most common), Maya ASCII/Binary, Blender native, Collada (DAE), glTF/GLB
- **Settings**: bake all constraints and IK to FK; include skeleton; include blendshapes; root motion include/exclude; export specific animation takes

### 5.8 Rig integration
- **Unity**: import FBX, configure Avatar, set up Animator Controller
- **Unreal**: import FBX, configure Skeleton, set up Animation Blueprint
- **Godot**: import glTF/FBX, configure Skeleton, set up AnimationPlayer
- **Web**: Three.js or Babylon.js with glTF rigs
- **Custom**: parse rig data and apply to custom systems

---

## 6. Texturing, UV, and PBR

### 6.1 UV mapping
- **Basics**: UV coordinates map 3D to 2D texture space (0-1 UV space); unwrapping flattens geometry; seams enable flattening; islands are connected UV groups; UV density = texel consistency
- **Unwrapping methods**: automatic (algorithmic), manual (seam placement and unfolding), projection (from views), cylindrical, spherical, box (6 directions)
- **Best practices**: minimize distortion; hide seams in less visible areas; consistent texel density; pack islands efficiently; extra UV sets for lightmaps and baking; organize UVs logically for painting

### 6.2 Texture painting
- **Tools**: brushes (paint, airbrush, smudge, blur), stencils, clone, fill, masking, layers for non-destructive painting
- **Map types**: base color, normal (surface detail and depth), roughness, metallic, ambient occlusion (self-shadowing and contact shadows), emission (glowing areas), height/displacement (actual geometric displacement)
- **Techniques**: hand painting, photo bashing, procedural generation, baking (high-poly detail to texture), texture projection, texture synthesis (from samples)

### 6.3 PBR fundamentals
- Based on real-world physics: energy conservation, microsurface theory, Fresnel (reflectivity varies with viewing angle)
- Workflows: metallic (metallic vs non-metallic surfaces), specular (separate specular map)
- **Maps**: albedo/diffuse (base color without lighting), normal, roughness (specular reflection), metallic, ambient occlusion, emission
- **Material properties**: albedo, roughness, metallic, normal, emission (emits light or not), opacity (transparent or not)

### 6.4 Substance Painter and Designer
- **Painter**: paint in 3D space; smart materials (procedural with smart masks); non-destructive layer stack; baking; atlas generation (combine textures into one atlas); export to various formats and engines
- **Designer**: node-based procedural materials; filters; gradients; pattern generators; export
- **Best practices**: non-destructive layers and masks; smart materials for efficiency; bake high-poly detail; organize layers and materials; configure export for the target engine; optimize textures for performance

### 6.5 Shader basics and node graphs
- **Shaders**: programs that decide surface rendering. Vertex shaders process vertices and pass data on. Fragment shaders process pixels and output color.
- **Properties and inputs**: exposed artist parameters; textures, colors, values. Outputs: final color and other outputs.
- **Node graphs**: nodes (operations), connections, inputs, outputs, sub-graphs (reusable logic)
- **Common nodes**: Texture Sample (sample at UV), Math, Color, Vector, Lerp (linear interpolation), Fresnel

### 6.6 Atlasing and texture optimization
- Atlases combine textures into one; UV packing efficiently in the atlas; channel packing (multiple maps in one texture's channels); mipmaps for distance; texture arrays for many textures
- Reduce resolution where appropriate; efficient formats (ASTC, ETC2, BC7); compression; streaming by distance; manage the texture memory budget
- Platform notes:
  - Mobile: lower resolution, simpler formats
  - Console: medium optimization, balance quality and performance
  - PC: higher quality, more complex textures
  - VR: high frame rate priority, reduced complexity
  - Web: efficient formats, progressive loading

### 6.7 Texture export
- **Formats**: PNG (lossless; UI and transparency), JPG (lossy; photos), TGA (uncompressed; intermediates), PSD (editable Photoshop), EXR (high dynamic range; baking)
- **Settings**: resolution; color space (sRGB vs Linear); alpha channel include/exclude; mipmaps generate/exclude; compression apply/exclude
- **Integration**: Unity, Unreal, Godot (import texture, set import settings, assign to materials); Web (Three.js or Babylon.js); Custom (parse texture data)

---

## 7. 3D animation

### 7.1 Principles
- **The 12 principles**: squash and stretch (weight, flexibility, impact); anticipation; staging (clear, unmistakable action); straight ahead vs pose to pose (workflows); follow-through and overlapping action; slow in and slow out; arcs; secondary action; timing (frames for action); exaggeration; solid drawing (3D form and weight); appeal
- **Additional**: weight (mass, gravity); balance (equilibrium); rhythm (pleasing patterns of motion); personality; readability (clear, understandable action)

### 7.2 Keyframing workflow
- Stages: blocking (key poses) > breakdowns (timing) > in-betweening (fill frames) > polishing (refine curves, add secondary motion) > review (multiple angles)
- Key types: pose keys, timing keys, breakdown keys, in-between keys
- Spacing: linear (constant speed), ease in (slow start), ease out (fast start), ease in out (slow start and end), custom

### 7.3 Procedural animation
- **Techniques**: physics-based, inverse kinematics (joints from end effector), forward kinematics (end effector from joints), constraint-based, mathematical functions (sine, noise)
- **Applications**: cloth, hair, particles and fluids, crowds, vegetation
- **Comparison**: procedural = dynamic, unpredictable, physics-based; keyframed = controlled, predictable, artist-directed; hybrid = combine both

### 7.4 Curves and Graph Editor
- **Curve types**: linear (straight), bezier (smooth with handles), stepped (instant), constant (hold until next key)
- **Editing**: tangent handles; tangent types (auto, clamped, linear, stepped, free); smoothing to reduce noise; filtering; copying curves between attributes
- **Techniques**: offset keys (overlapping action), scale keys (timing), mirror keys (symmetry), cycle keys (loops), bake simulation (procedural to keys)

### 7.5 Blending, state machines, layers
- **Blending**: blend shapes (facial expressions), blend trees (parameter-driven), layer blending, additive blending, crossfading
- **State machines**: states (animations or groups), transitions, conditions, parameters, blend trees
- **Layers**: base; additive (on top); override (replace base); masking (body parts); layer weight

### 7.6 Export
- **Formats**: FBX (most common), Maya ASCII/Binary, Blender native, Collada (DAE), glTF/GLB
- **Settings**: bake constraints and IK; sample rate; animation compression; root motion include/exclude; takes
- **Integration**: Unity (import FBX, Animator Controller, clips); Unreal (FBX, Animation Blueprint, montage); Godot (glTF/FBX, AnimationPlayer, animation tree); Web (Three.js or Babylon.js with glTF); Custom (parse and apply)

### 7.7 Animation optimization
- Reduce key count; simplify curves; use IK/FK efficiently (do not overuse IK); simplify blend trees; compress animation data; reduce bone count (see section 8.3 for shared budgets)
- Memory, CPU, GPU cost, and network bandwidth for multiplayer are the main real-time concerns

---

## 8. Real-time rig and animation budgets

Shared across rigging and animation. Targets:
- **Frame rate**: maintain target
- **Memory**: minimize rig and animation memory
- **CPU and GPU**: reduce rig and animation cost
- **Network**: reduce bandwidth for multiplayer

Per platform:
- **Mobile**: lower bone count, simpler rigs and animations
- **Console**: medium optimization, balance quality and performance
- **PC**: higher quality, more complex rigs and animations
- **VR**: high frame rate priority, reduced complexity
- **AR**: real-time performance priority

Rig-specific optimizations: reduce bone count; simplify constraints; optimize weights; use IK/FK efficiently; reduce control count; optimize the joint hierarchy.

---

## 9. Asset optimization (real-time)

### 9.1 Polygon reduction
- **Decimation**: reduce polygon count while preserving shape; use decimation modifiers or tools; set an appropriate ratio; keep silhouette and important detail; clean topology afterward; assess quality
- **Retopology**: for clean topology, use automatic or manual retopology (quad-based, edge flow). Method details: `3d-modeling-and-roblox`.
- **Best practices**: prioritize important areas; reduce in less visible areas; maintain silhouette; clean topology; test in the engine; iterate

### 9.2 LOD (level of detail)
- **Levels**: LOD0 (highest, closest), LOD1 (medium), LOD2 (low, far), LOD3+ (very low, very far)
- Choose LOD count by asset importance; set transition distances
- **Creation**: manual; automatic generation; decimation; retopology; material reduction; texture reduction
- **Transitions**: set appropriate distances; smooth transitions; dithering; hysteresis (prevents flicker); test in the engine; verify performance gains
- Standardize texel density and naming per LOD before producing all levels (see `3d-modeling-and-roblox`)

### 9.3 Texture compression and formats
- **Formats**: ASTC (mobile), ETC2 (mobile), BC7 (PC, console), BC5 (normal maps), DXT5 (legacy), PVRTC (iOS)
- **Compression**: lossless (quality) vs lossy (size); set quality; check for artifacts; use platform-specific formats; test in the target engine
- **Texture optimization**: reduce resolution; atlasing; channel packing; mipmap generation; streaming by distance; texture budget

### 9.4 Draw calls and batching
- **Reduction**: mesh batching; GPU instancing; static batching (static objects into one mesh); dynamic batching (runtime); material merging; texture atlasing
- **Engine methods**: SRP Batcher (Unity); instanced rendering (Unreal); custom batching
- **Best practices**: minimize draw calls; batch objects with the same materials; use instancing for repeats; optimize materials for batching; test and profile

### 9.5 Mesh optimization
- Vertex cache optimization; overdraw reduction; reduce triangle and vertex counts; mesh simplification; mesh compression
- Real-time costs: vertex processing, fragment processing, memory bandwidth, GPU and CPU utilization, frame rate

### 9.6 Platform budgets

| Platform | Polygons per object | Texture resolution | Draw calls per frame | Target |
|---|---|---|---|---|
| Mobile | 1K-10K | 512x512 to 1024x1024 | <100 | 30-60 FPS |
| Console | 10K-50K | 1024x1024 to 2048x2048 | <500 | 60 FPS |
| PC | 50K-100K | 2048x2048 to 4096x4096 | <1000 | 60+ FPS |
| VR | Low (high frame rate) | Medium | Minimize | 90+ FPS |
| AR | Low (real-time) | Low | Minimize | 60+ FPS |

Also for VR and AR: simplify materials and shaders for frame rate. Mobile also: simplify materials and shaders.

### 9.7 Tools and workflow
- **Profilers**: Unity Profiler, Unreal Insights, RenderDoc (graphics debugging), NVIDIA Nsight, AMD Radeon GPU Profiler, custom tools
- **Workflow**: profile > analyze > optimize > test > iterate > document
- **Practices**: profile first; fix bottlenecks first; test each change alone; measure impact; document trade-offs and decisions

---

## 10. Unity integration

### 10.1 Project structure
- **Assets folder**: all models, textures, materials, scripts
- **Scenes**: levels or environments
- **Prefabs**: reusable object templates
- **Packages**: external libraries and tools via Unity Package Manager
- **Project Settings**: physics, graphics, input, and other global configuration

### 10.2 GameObject hierarchy
- **Transform**: position, rotation, scale
- **Parent-child**: hierarchy for organization and transformation
- **Components**: modular functionality on GameObjects
- **Tags and layers**: organization and filtering for game logic

### 10.3 Scripting (C# basics)
- **Lifecycle**: Awake (on load), Start (before first Update), Update (per frame), FixedUpdate (fixed interval, physics), LateUpdate (after all Updates), OnDestroy (on destruction)
- **Common APIs**: Transform, Rigidbody, Collider, Renderer, Animation, Animator

### 10.4 Prefabs and components
- **Prefabs**: create by dragging a GameObject to the Project window; variants (inherit with overrides); nested prefabs; Prefab Mode (isolated edit); apply or revert overrides
- **Components**: Mesh Renderer, Mesh Filter, Skinned Mesh Renderer (animated meshes), Animator, Rigidbody, Collider

### 10.5 Asset import and Addressables
- **Model import**: scale, normals, tangents, animation clips
- **Texture import**: compression, max size, mipmaps
- **Audio import**: compression, load type, format
- **Asset bundles**: package assets for runtime loading
- **Addressables**: load by address or label; asset groups (build settings); content catalog (runtime database); LoadAsync for async loading; release and unload for memory

### 10.6 Unity optimization
- **Rendering**: draw call batching; GPU instancing; LOD Groups; occlusion culling; lightmapping for static objects
- **Performance**: object pooling (reuse instead of instantiate/destroy); avoid Update when possible, use coroutines; fixed timestep, optimized colliders; avoid allocations in Update; profile with the Unity Profiler

### 10.7 Shader Graph and VFX
- **Shader Graph**: node-based shaders without code; PBR Master node; Unlit Master node; custom properties exposed to the material inspector; sub-graphs
- **Visual Effects Graph**: particle systems; GPU particles (high-performance GPU simulation); event contexts (trigger on particle behavior); trails and ribbons; particle collision with scene objects

### 10.8 3D asset integration
- **FBX import**: from Blender, Maya, etc.
- **Scale conversion**: handle cm vs m. Blender export: 1.00 for Unity (see section 4).
- **Animation clips**: extract and configure
- **Rig import**: humanoid or generic rigs; configure Avatar (see section 5.8)
- **Material generation**: auto-generate materials from the model

### 10.9 Material setup
- **Standard shader**: PBR-based
- **Shader Graph materials**: custom materials
- **Properties**: albedo, metallic, smoothness, normal maps
- **Texture slots**: assign textures to material properties
- **Material variants**: variations for different states

---

## 11. Omniverse integration (NVIDIA)

### 11.1 Platform overview
- NVIDIA's open collaboration platform for 3D workflows
- Real-time path-traced (ray-traced) rendering
- Multi-user real-time collaboration
- Universal Scene Description (USD): open standard for scenes
- Connectors to 3D applications; extensions for added functionality

### 11.2 Applications
- **Create**: scene composition and rendering
- **View**: lightweight scene review
- **Code**: code-based scene creation and manipulation
- **Farm**: distributed rendering farm
- **Nucleus**: collaboration server for multi-user workflows

### 11.3 Workflows
Import, compose (USD), render (real-time ray-traced), collaborate (real-time multi-user), export to formats and engines.

### 11.4 USD
- **Primary format** for Omniverse scenes
- **Variants**: multiple variants per asset
- **Instancing**: efficient repeated assets
- **Layers**: layered scene composition
- **References**: reference external USD files
- **Payloads**: efficient loading of large scenes

### 11.5 Supported formats
- USD (.usd, .usda, .usdc): primary
- FBX (.fbx), OBJ (.obj), glTF/GLB (.gltf, .glb), Alembic (.abc; animation and particle data), MDL (.mdl; Material Definition Language)

### 11.6 Asset preparation
- Scale in meters; Y-up orientation
- Convert materials to MDL
- Optimize textures for real-time
- Bake animations to USD
- Optimize for real-time rendering

### 11.7 Streaming
- **Requirements**: bandwidth; low latency for collaboration; efficient compression; balanced resolution and performance; target frame rate; cross-user sync
- **Optimization**: LOD by distance; texture streaming by distance; geometry streaming by visibility; instancing; culling; optimize for target hardware
- **Practices**: progressive loading; priority loading (important assets first); background loading; local caching; network optimization; graceful network error handling

### 11.8 Physics and interactivity
- **Physics**: PhysX engine; rigid bodies; soft bodies; cloth; particles and fluids; collision detection and handling
- **Interactive elements**: objects responding to input; physics-based interaction; Python scripting; animation; triggers on conditions; input handling (mouse, keyboard, VR controllers)
- **Animation and simulation**: keyframe, procedural, physics-based; blendshapes (facial); skeleton animation; particle and physics simulation

### 11.9 Multi-user collaboration
- **Nucleus server**: collaboration backbone
- **Features**: live sync; user presence; conflict resolution when users edit the same object; permissions; built-in chat; live editing; version control with revert; comments and annotations; review others' changes; merge; export final scene
- **Best practices**: communicate; organize scene and assets logically; set permissions; resolve conflicts quickly; use version control for important changes; test collaboration workflows regularly

### 11.10 Audio and environment
- **Spatial audio**: positional 3D audio; reverb and acoustics; occlusion; distance attenuation; Doppler effect; multiple sources
- **Environment**: real-time ray-traced lighting; PBR materials with MDL; procedural sky; atmosphere and fog; weather; time of day
- **Audio integration**: audio connectors; formats; streaming for large projects; mixing; effects; export

### 11.11 Export and integration
- **Formats**: USD, FBX, glTF/GLB, OBJ, Alembic, MDL
- **Settings**: scale and orientation for target; convert materials; optimize textures; bake animations; optimize per platform
- **Integration**: Unity (USD for Unity), Unreal (USD for Unreal), Maya (USD for Maya), Blender (USD for Blender), Web (glTF), Custom (custom formats for custom engines)

---

## 12. VRoid Studio, VRM, and VTuber avatars

### 12.1 VRoid Studio
- Application for creating 3D avatars; free for personal and commercial use
- Real-time preview; export to VRM for VTuber software
- **Tabs**: Customize (appearance), Outfit (outfit and accessories), Pose (pose and expression), Background, Export (VRM)
- **Customization**: face (shape, eyes, eyebrows, nose, mouth), hair (style, color, accessories), body (shape, height, proportions), skin (tone, texture), outfit and accessories, expressions

### 12.2 VRM format
- Open format for 3D avatars in VR/AR; based on glTF 2.0; VRM-specific extensions
- Contents: blendshapes (expressions and lip sync), standardized bone structure, physics (hair, clothing, accessories), PBR materials, metadata and licensing, first-person view settings
- **Compatible with**: VSeeFace, Luppet (macOS), VMagicMirror (Windows), VRChat, VRoid Hub (sharing), custom applications

### 12.3 Live2D vs VRM
- **Live2D**: 2D animated characters; lower performance cost; simpler setup; for 2D art style. Tools: Live2D Cubism (create), Live2D Viewer (preview).
- **VRM**: 3D animated characters; more expressive; 3D movement; for 3D art style.

### 12.4 Streaming setup (VRM)
- Import VRM into the VTuber software
- Configure face tracking and motion capture
- Integrate with streaming software (OBS, Streamlabs, etc.)
- Optimize for real-time streaming

### 12.5 Face tracking
- **Technologies**: webcam; Face ID (iOS); depth camera; markers; machine learning; hybrid
- **VSeeFace**: import VRM; camera setup; tracking settings; expression mapping; lip sync; performance
- **Luppet**: import VRM; camera setup; tracking settings; expression mapping; lip sync; performance
- **Other**: VMagicMirror (Windows), VRChat (VRM support), VRoid Hub, custom applications

### 12.6 Motion capture
- **Technologies**: face, body, hand, and eye tracking; lip sync to audio; full body
- **Setup**: camera setup; lighting; plain background; calibration; performance; test before streaming
- **Best practices**: even lighting; plain, contrasting background; optimal distance from camera; natural movement; calibrate regularly; test before streaming

### 12.7 Accessories and advanced customization
- **Accessories**: hair clips and ribbons; clothing, costumes; props; effects (particles, lighting); physics; custom accessories
- **Advanced**: custom textures, models, animations, physics, materials, and effects

### 12.8 VRM export and optimization
- **Export settings**: VRM format; texture resolution; mesh quality; physics for hair and clothing; metadata and licensing; preview before export
- **Optimization**: reduce polygon count; reduce texture resolution; optimize physics and materials; reduce file size for faster loading; optimize for real-time streaming
- **Per-platform**: VSeeFace, Luppet, VMagicMirror, VRChat, custom applications, web

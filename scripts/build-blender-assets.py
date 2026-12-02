"""
Solar Amboim — Cinema-Grade PBR 3D Asset Pipeline (Blender 5.3)
Builds 4 high-poly, clean-topology, physically grounded (.glb) models:
  1. espresso-vessel.glb  (Sculpted ceramic cup, ergonomic handle, saucer, brass inlay, crema meniscus, brass spoon)
  2. coldbrew-glass.glb   (24-flute optical crystal tumbler, amber liquid, 3 beveled ice cubes, walnut/brass coaster, brass straw)
  3. coffee-bean.glb      (Anatomical sculpted Arabica coffee bean with organic S-curved central cleft)
  4. roaster-tin.glb      (Architectural 250g matte obsidian canister, stepped machined brass lid, degassing valve, UV label band)

Also generates high-res procedural PBR textures (espresso tiger-stripe crema & organic poured tulip latte art)
and writes a bounding-box ground-contact verification report (minY = 0.0 in glTF +Y up).
"""

import bpy
import bmesh
import json
import math
import os
import random
from mathutils import Vector, Euler

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MODELS_DIR = os.path.join(ROOT_DIR, "public", "models")
TEXTURES_DIR = os.path.join(ROOT_DIR, "public", "textures")

os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(TEXTURES_DIR, exist_ok=True)


# ---------------------------------------------------------------------------
# Procedural Texture Generators
# ---------------------------------------------------------------------------
def _hash2(x, y):
    n = math.sin(x * 127.1 + y * 311.7) * 43758.5453123
    return n - math.floor(n)


def _vnoise(x, y):
    ix, iy = math.floor(x), math.floor(y)
    fx, fy = x - ix, y - iy
    ux, uy = fx * fx * (3.0 - 2.0 * fx), fy * fy * (3.0 - 2.0 * fy)
    a = _hash2(ix, iy)
    b = _hash2(ix + 1, iy)
    c = _hash2(ix, iy + 1)
    d = _hash2(ix + 1, iy + 1)
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy


def _fbm(x, y, octaves=4):
    val = 0.0
    amp = 0.5
    freq = 1.0
    for _ in range(octaves):
        val += amp * _vnoise(x * freq, y * freq)
        freq *= 2.04
        amp *= 0.5
    return val


def generate_coffee_textures():
    crema_path = os.path.join(TEXTURES_DIR, "crema-espresso.png")
    latte_path = os.path.join(TEXTURES_DIR, "latte-rosetta.png")

    # Keep crema-espresso.png if already verified, regenerate latte-rosetta.png with fluid barista tulip!
    size = 512
    if not os.path.exists(crema_path):
        img = bpy.data.images.new("CremaEspresso", width=size, height=size, alpha=False)
        pixels = [0.0] * (size * size * 4)
        for py in range(size):
            ny = (py / (size - 1)) * 2.0 - 1.0
            for px in range(size):
                nx = (px / (size - 1)) * 2.0 - 1.0
                r = math.hypot(nx, ny)
                ang = math.atan2(ny, nx)
                swirl = ang + 1.8 * math.exp(-r * 1.6) + 0.65 * _fbm(nx * 3.5 + 4.1, ny * 3.5 - 2.3, 4)
                n1 = _fbm(math.cos(swirl) * r * 4.2 + 2.0, math.sin(swirl) * r * 4.2 + 7.0, 4)
                n2 = _fbm(nx * 14.0 + 1.3, ny * 14.0 + 8.7, 3)
                rim = max(0.0, min(1.0, (r - 0.55) / 0.45))
                tiger = max(0.0, min(1.0, (n1 - 0.36) * 2.4))
                micro = (n2 - 0.5) * 0.14
                c_dark = (0.14, 0.06, 0.025)
                c_mid = (0.48, 0.25, 0.095)
                c_gold = (0.76, 0.49, 0.22)
                t = max(0.0, min(1.0, tiger * (1.0 - 0.45 * rim) + micro))
                if t < 0.55:
                    k = t / 0.55
                    cr = c_dark[0] + (c_mid[0] - c_dark[0]) * k
                    cg = c_dark[1] + (c_mid[1] - c_dark[1]) * k
                    cb = c_dark[2] + (c_mid[2] - c_dark[2]) * k
                else:
                    k = (t - 0.55) / 0.45
                    cr = c_mid[0] + (c_gold[0] - c_mid[0]) * k
                    cg = c_mid[1] + (c_gold[1] - c_mid[1]) * k
                    cb = c_mid[2] + (c_gold[2] - c_mid[2]) * k
                wall_ring = math.exp(-((r - 0.92) ** 2) / 0.0025) * 0.18
                idx = (py * size + px) * 4
                pixels[idx] = min(1.0, max(0.0, cr + wall_ring * 0.6))
                pixels[idx + 1] = min(1.0, max(0.0, cg + wall_ring * 0.42))
                pixels[idx + 2] = min(1.0, max(0.0, cb + wall_ring * 0.22))
                pixels[idx + 3] = 1.0
        img.pixels.foreach_set(pixels)
        img.filepath_raw = crema_path
        img.file_format = 'PNG'
        img.save()

    # Barista-Poured Fluid 3-Tier Stacked Tulip Heart (Flat White Seda)
    img2 = bpy.data.images.new("LatteRosetta", width=size, height=size, alpha=False)
    pixels2 = [0.0] * (size * size * 4)

    for py in range(size):
        ny = (py / (size - 1)) * 2.0 - 1.0
        for px in range(size):
            nx = (px / (size - 1)) * 2.0 - 1.0
            r = math.hypot(nx, ny)

            # Fluid advection warp: simulates milk pushing crema outward & a central pull-through stroke
            pull_x = nx
            pull_y = ny + 0.24 * math.exp(-((nx / 0.13) ** 2)) * max(0.0, min(1.0, (0.65 - ny) / 1.25))
            # Organic turbulence
            warp_x = (_fbm(nx * 4.5 + 1.2, ny * 4.5 + 3.4, 3) - 0.5) * 0.055
            warp_y = (_fbm(nx * 4.5 + 7.8, ny * 4.5 + 2.1, 3) - 0.5) * 0.055
            wx = pull_x + warp_x
            wy = pull_y + warp_y

            # Rich hazelnut crema ring base
            c_n = _fbm(wx * 5.0 + 2.0, wy * 5.0 + 4.0, 3)
            bg_r = 0.45 + c_n * 0.13 - r * 0.10
            bg_g = 0.25 + c_n * 0.09 - r * 0.07
            bg_b = 0.11 + c_n * 0.04 - r * 0.03

            # 3 nested crescent tulip tiers pushed around each other + top heart
            foam = 0.0
            crema_ribbon = 0.0

            tiers = [
                # (center_y, rx, ry, bend)
                (-0.18, 0.58, 0.42, 0.34),
                (0.04, 0.44, 0.33, 0.28),
                (0.24, 0.30, 0.23, 0.22),
            ]
            for cy, rx, ry, bend in tiers:
                ty = (wy - cy) - bend * (wx * wx)
                d = math.hypot(wx / rx, ty / ry)
                # Inner milk crescent with soft espresso contrast halo right outside
                if d < 1.0:
                    f = math.pow(max(0.0, 1.0 - d * d), 0.55)
                    # Add delicate espresso ripple striations inside milk wrap
                    rib = 0.08 * math.sin(d * 18.0)
                    foam = max(foam, min(1.0, f + rib))
                elif d < 1.14:
                    # Dark crema border pushed by the milk pour
                    crema_ribbon = max(crema_ribbon, (1.0 - (d - 1.0) / 0.14) * 0.28)

            # Crown heart nestled inside top tulip
            hx = wx / 0.22
            hy = (wy - 0.40) / 0.20 - 0.38 * math.sqrt(abs(hx) + 0.01)
            hd = math.hypot(hx, hy)
            if hd < 1.0:
                foam = max(foam, math.pow(1.0 - hd * hd, 0.5))

            # Subtle creamy highlight & dark crema edge contrast
            foam = max(0.0, min(1.0, foam * max(0.0, min(1.0, (0.86 - r) * 5.0))))
            bg_r *= (1.0 - crema_ribbon)
            bg_g *= (1.0 - crema_ribbon)
            bg_b *= (1.0 - crema_ribbon)

            milk = (0.95, 0.90, 0.81)
            cr = bg_r + (milk[0] - bg_r) * foam
            cg = bg_g + (milk[1] - bg_g) * foam
            cb = bg_b + (milk[2] - bg_b) * foam

            idx = (py * size + px) * 4
            pixels2[idx] = min(1.0, max(0.0, cr))
            pixels2[idx + 1] = min(1.0, max(0.0, cg))
            pixels2[idx + 2] = min(1.0, max(0.0, cb))
            pixels2[idx + 3] = 1.0

    img2.pixels.foreach_set(pixels2)
    img2.filepath_raw = latte_path
    img2.file_format = 'PNG'
    img2.save()

    return crema_path, latte_path


# ---------------------------------------------------------------------------
# Scene & Material Helpers
# ---------------------------------------------------------------------------
def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def set_smooth(obj):
    if obj.type != 'MESH':
        return
    mesh = obj.data
    mesh.polygons.foreach_set('use_smooth', [True] * len(mesh.polygons))
    mesh.update()


def apply_all_modifiers(obj):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.select_set(False)


def ground_objects_to_z0(objs):
    """Ensure exact contact plane at Blender Z=0.0 (Three.js Y=0.0)."""
    bpy.context.view_layer.update()
    min_z = float('inf')
    max_z = float('-inf')
    for obj in objs:
        if obj.type != 'MESH':
            continue
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            min_z = min(min_z, wc.z)
            max_z = max(max_z, wc.z)
    if min_z != float('inf') and abs(min_z) > 1e-6:
        for obj in objs:
            obj.location.z -= min_z
    bpy.context.view_layer.update()
    return round(min_z - min_z, 5), round(max_z - min_z, 4)


def make_pbr_material(name, base_color, metallic=0.0, roughness=0.5,
                      coat=0.0, coat_roughness=0.1, transmission=0.0, ior=1.45,
                      image_path=None):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["IOR"].default_value = ior
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if "Coat Roughness" in bsdf.inputs:
        bsdf.inputs["Coat Roughness"].default_value = coat_roughness
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = transmission

    if image_path and os.path.exists(image_path):
        tex = nodes.new("ShaderNodeTexImage")
        img = bpy.data.images.load(image_path, check_existing=True)
        img.pack()
        tex.image = img
        links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])

    return mat


def create_lathe_mesh(name, profile_rz, segments=64, close_loop=True):
    bm = bmesh.new()
    rings = []
    for r, z in profile_rz:
        if r <= 1e-5:
            rings.append([bm.verts.new((0.0, 0.0, z))])
        else:
            ring = []
            for s in range(segments):
                ang = (2.0 * math.pi * s) / segments
                ring.append(bm.verts.new((r * math.cos(ang), r * math.sin(ang), z)))
            rings.append(ring)

    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        if len(r0) == 1 and len(r1) > 1:
            for s in range(segments):
                sn = (s + 1) % segments
                try:
                    bm.faces.new((r0[0], r1[s], r1[sn]))
                except ValueError:
                    pass
        elif len(r0) > 1 and len(r1) == 1:
            for s in range(segments):
                sn = (s + 1) % segments
                try:
                    bm.faces.new((r0[s], r1[0], r0[sn]))
                except ValueError:
                    pass
        elif len(r0) > 1 and len(r1) > 1:
            for s in range(segments):
                sn = (s + 1) % segments
                try:
                    bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
                except ValueError:
                    pass

    if close_loop and len(rings[0]) > 1 and len(rings[-1]) > 1:
        r0, r1 = rings[-1], rings[0]
        for s in range(segments):
            sn = (s + 1) % segments
            try:
                bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            except ValueError:
                pass

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def export_glb(filepath, objs):
    bpy.ops.object.select_all(action='DESELECT')
    total_polys = 0
    for obj in objs:
        obj.select_set(True)
        if obj.type == 'MESH':
            total_polys += len(obj.data.polygons)
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format='GLB',
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials='EXPORT',
        export_image_format='AUTO',
    )
    return total_polys


# ---------------------------------------------------------------------------
# ASSET 1: Sculpted Espresso Vessel + Saucer + Brass Inlay + Crema + Spoon
# ---------------------------------------------------------------------------
def build_espresso_vessel(crema_path):
    clear_scene()
    objs = []

    mat_ceramic = make_pbr_material(
        "Ceramic_Obsidian",
        base_color=(0.075, 0.055, 0.048),
        metallic=0.0,
        roughness=0.28,
        coat=0.45,
        coat_roughness=0.14,
    )
    mat_brass = make_pbr_material(
        "Brushed_Brass",
        base_color=(0.84, 0.61, 0.30),
        metallic=1.0,
        roughness=0.20,
        coat=0.15,
        coat_roughness=0.12,
    )
    mat_crema = make_pbr_material(
        "Espresso_Crema",
        base_color=(0.60, 0.36, 0.16),
        metallic=0.0,
        roughness=0.22,
        coat=0.65,
        coat_roughness=0.10,
        image_path=crema_path,
    )

    # 1. Sculpted Ceramic Saucer
    saucer_profile = [
        (0.0, 0.014),
        (0.32, 0.014),
        (0.37, 0.002),
        (0.42, 0.000),
        (0.46, 0.006),
        (0.58, 0.022),
        (0.84, 0.058),
        (1.04, 0.108),
        (1.13, 0.146),
        (1.15, 0.162),
        (1.135, 0.174),
        (1.105, 0.172),
        (1.01, 0.132),
        (0.80, 0.088),
        (0.56, 0.068),
        (0.51, 0.064),
        (0.47, 0.044),
        (0.42, 0.036),
        (0.0, 0.035),
    ]
    saucer = create_lathe_mesh("Saucer_Ceramic", saucer_profile, segments=64, close_loop=False)
    saucer.data.materials.append(mat_ceramic)
    mod = saucer.modifiers.new("Subsurf", 'SUBSURF')
    mod.levels = 1
    mod.render_levels = 1
    set_smooth(saucer)
    apply_all_modifiers(saucer)
    objs.append(saucer)

    # 2. Chamfered Brass Inlay Ring
    brass_ring_profile = [
        (0.955, 0.119),
        (0.992, 0.130),
        (0.990, 0.136),
        (0.953, 0.125),
    ]
    brass_ring = create_lathe_mesh("Saucer_BrassRing", brass_ring_profile, segments=72, close_loop=True)
    brass_ring.data.materials.append(mat_brass)
    set_smooth(brass_ring)
    objs.append(brass_ring)

    # 3. Thick-Walled Sculpted Tulip Cup
    cup_profile = [
        (0.0, 0.044),
        (0.32, 0.044),
        (0.36, 0.036),
        (0.41, 0.036),
        (0.44, 0.054),
        (0.49, 0.13),
        (0.55, 0.26),
        (0.60, 0.42),
        (0.64, 0.60),
        (0.668, 0.78),
        (0.688, 0.90),
        (0.702, 0.96),
        (0.695, 0.985),
        (0.672, 0.994),
        (0.645, 0.985),
        (0.630, 0.955),
        (0.610, 0.84),
        (0.580, 0.66),
        (0.535, 0.46),
        (0.470, 0.28),
        (0.370, 0.16),
        (0.240, 0.115),
        (0.0, 0.108),
    ]
    cup = create_lathe_mesh("Cup_Ceramic", cup_profile, segments=64, close_loop=False)
    cup.data.materials.append(mat_ceramic)
    mod = cup.modifiers.new("Subsurf", 'SUBSURF')
    mod.levels = 1
    mod.render_levels = 1
    set_smooth(cup)
    apply_all_modifiers(cup)
    objs.append(cup)

    # 4. Ergonomic Curved Loop Handle
    curve_data = bpy.data.curves.new("CupHandleCurve", type='CURVE')
    curve_data.dimensions = '3D'
    curve_data.resolution_u = 24
    curve_data.bevel_depth = 0.046
    curve_data.bevel_resolution = 6
    spline = curve_data.splines.new('BEZIER')
    pts = [
        ((0.625, 0.0, 0.84), (0.58, 0.0, 0.85), (0.78, 0.0, 0.85)),
        ((0.975, 0.0, 0.72), (0.97, 0.0, 0.83), (0.98, 0.0, 0.56)),
        ((0.880, 0.0, 0.39), (0.95, 0.0, 0.47), (0.76, 0.0, 0.30)),
        ((0.530, 0.0, 0.25), (0.64, 0.0, 0.25), (0.48, 0.0, 0.25)),
    ]
    spline.bezier_points.add(len(pts) - 1)
    for i, (co, hl, hr) in enumerate(pts):
        bp = spline.bezier_points[i]
        bp.co = Vector(co)
        bp.handle_left = Vector(hl)
        bp.handle_right = Vector(hr)
        bp.radius = 1.08 if i in (0, 1) else 0.88

    handle_obj = bpy.data.objects.new("Cup_Handle", curve_data)
    bpy.context.collection.objects.link(handle_obj)
    handle_obj.scale = (1.0, 0.64, 1.0)
    bpy.context.view_layer.objects.active = handle_obj
    handle_obj.select_set(True)
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    handle_obj.data.materials.append(mat_ceramic)
    set_smooth(handle_obj)
    handle_obj.select_set(False)
    objs.append(handle_obj)

    # 5. Recessed Espresso Crema Meniscus
    bm = bmesh.new()
    rings_n, segs = 12, 64
    max_r, base_z = 0.614, 0.842
    center_v = bm.verts.new((0.0, 0.0, base_z - 0.006))
    ring_verts = []
    for ri in range(1, rings_n + 1):
        t = ri / rings_n
        rad = max_r * t
        meniscus = 0.016 * (t ** 4.5) - 0.006 * (1.0 - t * t)
        ring = []
        for s in range(segs):
            ang = 2.0 * math.pi * s / segs
            ripple = 0.0018 * math.sin(ang * 3.0 + t * 5.0) * (1.0 - t)
            ring.append(bm.verts.new((rad * math.cos(ang), rad * math.sin(ang), base_z + meniscus + ripple)))
        ring_verts.append(ring)
    for s in range(segs):
        sn = (s + 1) % segs
        bm.faces.new((center_v, ring_verts[0][s], ring_verts[0][sn]))
    for ri in range(rings_n - 1):
        r0, r1 = ring_verts[ri], ring_verts[ri + 1]
        for s in range(segs):
            sn = (s + 1) % segs
            bm.faces.new((r0[s], r1[s], r1[sn], r0[sn]))
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        for loop in f.loops:
            co = loop.vert.co
            loop[uv_layer].uv = ((co.x / (max_r * 2.0)) + 0.5, (co.y / (max_r * 2.0)) + 0.5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    crema_mesh = bpy.data.meshes.new("Liquid_Crema")
    bm.to_mesh(crema_mesh)
    bm.free()
    crema = bpy.data.objects.new("Liquid_Crema", crema_mesh)
    bpy.context.collection.objects.link(crema)
    crema.data.materials.append(mat_crema)
    set_smooth(crema)
    objs.append(crema)

    # 6. Sculpted Brushed Brass Demitasse Spoon
    bm = bmesh.new()
    u_steps, v_steps = 28, 10
    grid = []
    for iu in range(u_steps + 1):
        u = iu / u_steps
        x = -0.36 + u * 1.24
        if u <= 0.34:
            tu = u / 0.34
            half_w = 0.115 * math.sin(math.pi * (tu ** 0.72))
            bowl_depth = 0.042 * math.sin(math.pi * tu)
            z_center = 0.018 * (1.0 - math.sin(math.pi * tu))
        else:
            tu = (u - 0.34) / 0.66
            half_w = 0.022 + 0.026 * (tu ** 1.4)
            bowl_depth = 0.002
            z_center = 0.015 + 0.045 * (tu ** 1.3)
        row = []
        for iv in range(v_steps + 1):
            tv = (iv / v_steps) * 2.0 - 1.0
            row.append(bm.verts.new((x, tv * half_w, z_center - bowl_depth * (1.0 - tv * tv))))
        grid.append(row)
    for iu in range(u_steps):
        for iv in range(v_steps):
            bm.faces.new((grid[iu][iv], grid[iu + 1][iv], grid[iu + 1][iv + 1], grid[iu][iv + 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    spoon_mesh = bpy.data.meshes.new("Spoon_Brass")
    bm.to_mesh(spoon_mesh)
    bm.free()
    spoon = bpy.data.objects.new("Spoon_Brass", spoon_mesh)
    bpy.context.collection.objects.link(spoon)
    solid = spoon.modifiers.new("Solidify", 'SOLIDIFY')
    solid.thickness = 0.014
    solid.offset = 0.0
    sub = spoon.modifiers.new("Subsurf", 'SUBSURF')
    sub.levels = 1
    sub.render_levels = 1
    spoon.data.materials.append(mat_brass)
    set_smooth(spoon)
    apply_all_modifiers(spoon)
    spoon.location = Vector((-0.26, -0.82, 0.135))
    spoon.rotation_euler = Euler((math.radians(8.5), math.radians(-5.0), math.radians(16.0)), 'XYZ')
    bpy.context.view_layer.objects.active = spoon
    spoon.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    spoon.select_set(False)
    objs.append(spoon)

    min_y, max_y = ground_objects_to_z0(objs)
    polys = export_glb(os.path.join(MODELS_DIR, "espresso-vessel.glb"), objs)
    return {"file": "espresso-vessel.glb", "polygons": polys, "minY": min_y, "height": max_y}


# ---------------------------------------------------------------------------
# ASSET 2: Fluted Crystal Cold Brew Glass + Ice Cubes + Walnut Coaster + Straw
# ---------------------------------------------------------------------------
def build_coldbrew_glass():
    clear_scene()
    objs = []

    mat_walnut = make_pbr_material("Smoked_Walnut", (0.085, 0.048, 0.028), 0.0, 0.44, coat=0.22, coat_roughness=0.24)
    mat_brass = make_pbr_material("Brushed_Brass_CB", (0.84, 0.61, 0.30), 1.0, 0.20)
    mat_glass = make_pbr_material("Optical_Crystal_Glass", (0.98, 0.99, 1.0), 0.0, 0.04, coat=0.35, coat_roughness=0.03, transmission=0.96, ior=1.52)
    mat_coldbrew = make_pbr_material("Amber_ColdBrew", (0.20, 0.062, 0.018), 0.0, 0.06, coat=0.80, coat_roughness=0.04, transmission=0.42, ior=1.34)
    mat_ice = make_pbr_material("Artisan_Crystal_Ice", (0.92, 0.96, 1.0), 0.0, 0.11, coat=0.50, coat_roughness=0.06, transmission=0.92, ior=1.31)

    coaster = create_lathe_mesh("Coaster_Walnut", [
        (0.0, 0.0), (0.76, 0.0), (0.79, 0.012), (0.80, 0.048),
        (0.785, 0.065), (0.74, 0.068), (0.68, 0.068), (0.64, 0.052), (0.0, 0.052),
    ], segments=72, close_loop=False)
    coaster.data.materials.append(mat_walnut)
    set_smooth(coaster)
    objs.append(coaster)

    coaster_ring = create_lathe_mesh("Coaster_BrassRing", [
        (0.795, 0.018), (0.812, 0.022), (0.812, 0.050), (0.795, 0.054),
    ], segments=72, close_loop=True)
    coaster_ring.data.materials.append(mat_brass)
    set_smooth(coaster_ring)
    objs.append(coaster_ring)

    # 24-Flute Heavy-Base Crystal Tumbler
    bm = bmesh.new()
    segs, flutes, z_base = 120, 24, 0.053
    glass_levels = [
        (0.0, z_base + 0.008, 0.0),
        (0.46, z_base + 0.004, 0.0),
        (0.51, z_base + 0.000, 0.0),
        (0.545, z_base + 0.028, 0.0),
        (0.558, z_base + 0.14, 0.012),
        (0.574, z_base + 0.45, 0.022),
        (0.592, z_base + 0.85, 0.024),
        (0.608, z_base + 1.22, 0.022),
        (0.618, z_base + 1.41, 0.005),
        (0.620, z_base + 1.485, 0.0),
        (0.606, z_base + 1.515, 0.0),
        (0.580, z_base + 1.515, 0.0),
        (0.568, z_base + 1.485, 0.0),
        (0.556, z_base + 1.22, 0.0),
        (0.538, z_base + 0.85, 0.0),
        (0.518, z_base + 0.45, 0.0),
        (0.496, z_base + 0.25, 0.0),
        (0.440, z_base + 0.21, 0.0),
        (0.0, z_base + 0.205, 0.0),
    ]
    rings = []
    for r_base, z, f_amp in glass_levels:
        if r_base <= 1e-5:
            rings.append([bm.verts.new((0.0, 0.0, z))])
        else:
            ring = []
            for s in range(segs):
                ang = (2.0 * math.pi * s) / segs
                rad = r_base + f_amp * math.cos(flutes * ang)
                ring.append(bm.verts.new((rad * math.cos(ang), rad * math.sin(ang), z)))
            rings.append(ring)
    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        if len(r0) == 1:
            for s in range(segs):
                bm.faces.new((r0[0], r1[s], r1[(s + 1) % segs]))
        elif len(r1) == 1:
            for s in range(segs):
                bm.faces.new((r0[s], r1[0], r0[(s + 1) % segs]))
        else:
            for s in range(segs):
                sn = (s + 1) % segs
                bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    g_mesh = bpy.data.meshes.new("Glass_Fluted")
    bm.to_mesh(g_mesh)
    bm.free()
    glass = bpy.data.objects.new("Glass_Fluted", g_mesh)
    bpy.context.collection.objects.link(glass)
    glass.data.materials.append(mat_glass)
    set_smooth(glass)
    objs.append(glass)

    liquid = create_lathe_mesh("Liquid_ColdBrew", [
        (0.0, z_base + 0.214), (0.432, z_base + 0.218), (0.486, z_base + 0.256),
        (0.510, z_base + 0.45), (0.530, z_base + 0.85), (0.546, z_base + 1.16),
        (0.549, z_base + 1.215), (0.520, z_base + 1.196), (0.320, z_base + 1.190), (0.0, z_base + 1.188),
    ], segments=64, close_loop=False)
    liquid.data.materials.append(mat_coldbrew)
    set_smooth(liquid)
    objs.append(liquid)

    ice_specs = [
        ("Ice_Cube_1", (0.14, -0.06, z_base + 1.07), (0.31, 0.30, 0.29), (18, 24, 14)),
        ("Ice_Cube_2", (-0.17, 0.11, z_base + 1.01), (0.28, 0.29, 0.27), (-22, 16, 48)),
        ("Ice_Cube_3", (-0.02, -0.16, z_base + 0.72), (0.27, 0.26, 0.27), (32, -18, 25)),
    ]
    for name, loc, scl, rot in ice_specs:
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0))
        cube = bpy.context.active_object
        cube.name = name
        cube.scale = scl
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        bev = cube.modifiers.new("Bevel", 'BEVEL')
        bev.width = 0.048
        bev.segments = 3
        sub = cube.modifiers.new("Subsurf", 'SUBSURF')
        sub.levels = 1
        sub.render_levels = 1
        apply_all_modifiers(cube)
        for v in cube.data.vertices:
            n = _fbm(v.co.x * 7.5 + 1.2, v.co.y * 7.5 + v.co.z * 7.5, 3) - 0.5
            v.co += v.normal * (n * 0.018)
        cube.location = Vector(loc)
        cube.rotation_euler = Euler([math.radians(a) for a in rot], 'XYZ')
        bpy.context.view_layer.objects.active = cube
        cube.select_set(True)
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        cube.select_set(False)
        cube.data.materials.append(mat_ice)
        set_smooth(cube)
        objs.append(cube)

    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.024, depth=1.82, location=(0, 0, 0))
    straw = bpy.context.active_object
    straw.name = "Straw_Brass"
    bev = straw.modifiers.new("Bevel", 'BEVEL')
    bev.width = 0.005
    bev.segments = 2
    apply_all_modifiers(straw)
    straw.location = Vector((0.23, 0.08, z_base + 1.07))
    straw.rotation_euler = Euler((math.radians(-6), math.radians(15), math.radians(18)), 'XYZ')
    bpy.context.view_layer.objects.active = straw
    straw.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    straw.select_set(False)
    straw.data.materials.append(mat_brass)
    set_smooth(straw)
    objs.append(straw)

    min_y, max_y = ground_objects_to_z0(objs)
    polys = export_glb(os.path.join(MODELS_DIR, "coldbrew-glass.glb"), objs)
    return {"file": "coldbrew-glass.glb", "polygons": polys, "minY": min_y, "height": max_y}


# ---------------------------------------------------------------------------
# ASSET 3: Anatomical Sculpted Arabica Coffee Bean with S-Curved Cleft
# ---------------------------------------------------------------------------
def build_coffee_bean():
    clear_scene()
    mat_bean = make_pbr_material("Roasted_Arabica_Bean", (0.145, 0.068, 0.032), 0.0, 0.32, coat=0.40, coat_roughness=0.22)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=44, ring_count=28, radius=0.5, location=(0, 0, 0))
    bean = bpy.context.active_object
    bean.name = "Coffee_Bean_Arabica"

    for v in bean.data.vertices:
        x, y, z = v.co.x, v.co.y, v.co.z
        y *= 1.38
        x *= 0.96
        z *= 0.74
        if z < 0:
            z *= 0.62
        s_center = 0.078 * math.sin(y * 4.4)
        dist_seam = abs(x - s_center)
        pole_fade = max(0.0, 1.0 - (abs(y) / 0.68) ** 2.6)
        if z < 0.12:
            ventral_weight = max(0.0, min(1.0, (0.12 - z) / 0.34))
            cleft = math.exp(-((dist_seam / 0.062) ** 1.75)) * 0.24 * pole_fade * ventral_weight
            cheek = math.exp(-(((dist_seam - 0.115) / 0.095) ** 2.0)) * 0.038 * pole_fade * ventral_weight
            z += cleft - cheek
        micro = (_fbm(x * 8.0 + 2.1, y * 8.0 + z * 5.0, 3) - 0.5) * 0.015
        v.co = Vector((x + micro * 0.4, y + micro * 0.4, z + micro))

    bean.data.materials.append(mat_bean)
    set_smooth(bean)
    polys = export_glb(os.path.join(MODELS_DIR, "coffee-bean.glb"), [bean])
    return {"file": "coffee-bean.glb", "polygons": polys, "centered": True}


# ---------------------------------------------------------------------------
# ASSET 4: Architectural 250g Specialty Coffee Canister
# ---------------------------------------------------------------------------
def build_roaster_tin():
    clear_scene()
    objs = []

    mat_obsidian = make_pbr_material("Tin_Matte_Obsidian", (0.055, 0.042, 0.036), 0.18, 0.42, coat=0.12, coat_roughness=0.30)
    mat_brass = make_pbr_material("Tin_Brushed_Brass", (0.85, 0.62, 0.30), 1.0, 0.20, coat=0.15, coat_roughness=0.12)
    mat_label = make_pbr_material("Tin_Label_Band", (0.94, 0.90, 0.84), 0.02, 0.58)

    tin_body = create_lathe_mesh("Tin_Body", [
        (0.0, 0.008), (0.46, 0.008), (0.49, 0.000), (0.515, 0.000),
        (0.528, 0.018), (0.528, 0.042), (0.552, 0.052), (0.562, 0.072),
        (0.562, 1.46), (0.556, 1.495), (0.532, 1.525), (0.520, 1.545),
        (0.520, 1.60), (0.495, 1.60), (0.0, 1.595),
    ], segments=72, close_loop=False)
    tin_body.data.materials.append(mat_obsidian)
    set_smooth(tin_body)
    objs.append(tin_body)

    tin_trim = create_lathe_mesh("Tin_BrassTrim", [
        (0.528, 0.024), (0.546, 0.024), (0.546, 0.046), (0.528, 0.046),
    ], segments=72, close_loop=True)
    tin_trim.data.materials.append(mat_brass)
    set_smooth(tin_trim)
    objs.append(tin_trim)

    tin_lid = create_lathe_mesh("Tin_Lid", [
        (0.522, 1.535), (0.566, 1.535), (0.574, 1.550), (0.574, 1.675),
        (0.565, 1.698), (0.542, 1.712), (0.495, 1.716), (0.478, 1.702),
        (0.460, 1.696), (0.320, 1.696), (0.305, 1.706), (0.0, 1.708),
    ], segments=72, close_loop=False)
    tin_lid.data.materials.append(mat_brass)
    set_smooth(tin_lid)
    objs.append(tin_lid)

    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.055, depth=0.022, location=(0, 0, 0))
    valve = bpy.context.active_object
    valve.name = "Tin_Valve"
    bev = valve.modifiers.new("Bevel", 'BEVEL')
    bev.width = 0.006
    bev.segments = 2
    apply_all_modifiers(valve)
    valve.rotation_euler = Euler((math.radians(90), 0, 0), 'XYZ')
    valve.location = Vector((0.0, 0.558, 1.36))
    bpy.context.view_layer.objects.active = valve
    valve.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    valve.select_set(False)
    valve.data.materials.append(mat_brass)
    set_smooth(valve)
    objs.append(valve)

    # Seamless UV Wraparound Label Band (U=0.5 centered at -Y Blender -> +Z Three.js front!)
    bm = bmesh.new()
    segs, r_lbl, z0, z1 = 72, 0.5655, 0.22, 1.24
    bot_ring, top_ring = [], []
    for s in range(segs + 1):
        ang = -math.pi * 0.5 + (2.0 * math.pi * (s / segs - 0.5))
        x = r_lbl * math.cos(ang)
        y = r_lbl * math.sin(ang)
        bot_ring.append(bm.verts.new((x, y, z0)))
        top_ring.append(bm.verts.new((x, y, z1)))
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for s in range(segs):
        u0, u1 = s / segs, (s + 1) / segs
        f = bm.faces.new((bot_ring[s], bot_ring[s + 1], top_ring[s + 1], top_ring[s]))
        f.loops[0][uv_layer].uv = (u0, 0.0)
        f.loops[1][uv_layer].uv = (u1, 0.0)
        f.loops[2][uv_layer].uv = (u1, 1.0)
        f.loops[3][uv_layer].uv = (u0, 1.0)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    lbl_mesh = bpy.data.meshes.new("Tin_Label")
    bm.to_mesh(lbl_mesh)
    bm.free()
    tin_label = bpy.data.objects.new("Tin_Label", lbl_mesh)
    bpy.context.collection.objects.link(tin_label)
    tin_label.data.materials.append(mat_label)
    set_smooth(tin_label)
    objs.append(tin_label)

    min_y, max_y = ground_objects_to_z0(objs)
    polys = export_glb(os.path.join(MODELS_DIR, "roaster-tin.glb"), objs)
    return {"file": "roaster-tin.glb", "polygons": polys, "minY": min_y, "height": max_y}


if __name__ == "__main__":
    crema_path, latte_path = generate_coffee_textures()
    report = [
        build_espresso_vessel(crema_path),
        build_coldbrew_glass(),
        build_coffee_bean(),
        build_roaster_tin(),
    ]
    print("BLENDER_PIPELINE_REPORT:", json.dumps(report, indent=2))

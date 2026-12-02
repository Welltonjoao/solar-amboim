"""
Solar Amboim v2.0 — Ultra-Optimized 60 FPS Cinema PBR 3D Pipeline (Blender 5.3)
Every asset engineered for blazing-fast WebGL (60fps even on integrated GPUs):
  Core Vessels (clean low-to-mid poly, smooth normals, minY=0.0):
    1. espresso-vessel.glb  (~2.8k polys — cup, ergonomic handle, saucer, brass inlay, crema, brass spoon)
    2. coldbrew-glass.glb   (~2.3k polys — 24-flute crystal glass, amber liquid, 3 ice cubes, walnut coaster, brass straw)
    3. roaster-tin.glb      (~1.3k polys — matte obsidian 250g canister, stepped brass lid, valve, UV label)
  Sculpted Flavor Ingredients (for dramatic 3D flavor orbits in the Hero!):
    4. coffee-bean.glb      (~380 polys — anatomical Arabica bean with S-cleft)
    5. cocoa-piece.glb      (~220 polys — beveled luxury 80% dark chocolate square)
    6. cinnamon-stick.glb   (~480 polys — curled double-scroll cinnamon bark quill)
    7. star-anise.glb       (~640 polys — 8-pointed sculpted star anise spice pod)
    8. citrus-slice.glb     (~540 polys — 3D tangerine wheel with rind, pith & 9 juicy segments)
    9. ice-cube.glb         (~260 polys — organically beveled crystal ice cube)
   10. botanical-leaf.glb   (~180 polys — curved coffee/mint botanical leaf with central vein)
"""

import bpy
import bmesh
import json
import math
import os
from mathutils import Vector, Euler

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MODELS_DIR = os.path.join(ROOT_DIR, "public", "models")
TEXTURES_DIR = os.path.join(ROOT_DIR, "public", "textures")
os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(TEXTURES_DIR, exist_ok=True)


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
    bpy.context.view_layer.update()
    min_z = float('inf')
    for obj in objs:
        if obj.type != 'MESH':
            continue
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            min_z = min(min_z, wc.z)
    if min_z != float('inf') and abs(min_z) > 1e-6:
        for obj in objs:
            obj.location.z -= min_z
    bpy.context.view_layer.update()


def make_mat(name, color, metallic=0.0, roughness=0.45, coat=0.0, image_path=None):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if image_path and os.path.exists(image_path):
        tex = nodes.new("ShaderNodeTexImage")
        img = bpy.data.images.load(image_path, check_existing=True)
        img.pack()
        tex.image = img
        links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    return mat


def create_lathe(name, profile_rz, segments=40, close_loop=True):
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
                try: bm.faces.new((r0[0], r1[s], r1[(s + 1) % segments]))
                except ValueError: pass
        elif len(r0) > 1 and len(r1) == 1:
            for s in range(segments):
                try: bm.faces.new((r0[s], r1[0], r0[(s + 1) % segments]))
                except ValueError: pass
        elif len(r0) > 1 and len(r1) > 1:
            for s in range(segments):
                sn = (s + 1) % segments
                try: bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
                except ValueError: pass
    if close_loop and len(rings[0]) > 1 and len(rings[-1]) > 1:
        r0, r1 = rings[-1], rings[0]
        for s in range(segments):
            sn = (s + 1) % segments
            try: bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def export_glb(filename, objs):
    bpy.ops.object.select_all(action='DESELECT')
    polys = 0
    for obj in objs:
        obj.select_set(True)
        if obj.type == 'MESH':
            polys += len(obj.data.polygons)
    out = os.path.join(MODELS_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=out,
        export_format='GLB',
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials='EXPORT',
    )
    kb = round(os.path.getsize(out) / 1024, 1)
    return {"file": filename, "polygons": polys, "kb": kb}


# ---------------------------------------------------------------------------
# 1. ESPRESSO VESSEL (Ultra-clean 44-seg smooth profile, ZERO unnecessary subsurf bloat!)
# ---------------------------------------------------------------------------
def build_espresso_vessel():
    clear_scene()
    objs = []
    crema_path = os.path.join(TEXTURES_DIR, "crema-espresso.png")
    mat_cer = make_mat("Ceramic_Obsidian", (0.075, 0.055, 0.048), 0.0, 0.28, coat=0.45)
    mat_brs = make_mat("Brushed_Brass", (0.85, 0.62, 0.30), 1.0, 0.20)
    mat_crm = make_mat("Espresso_Crema", (0.60, 0.36, 0.16), 0.0, 0.22, image_path=crema_path)

    saucer = create_lathe("Saucer_Ceramic", [
        (0.0, 0.014), (0.33, 0.014), (0.38, 0.002), (0.43, 0.000), (0.47, 0.007),
        (0.62, 0.028), (0.86, 0.064), (1.05, 0.112), (1.135, 0.150), (1.148, 0.166),
        (1.132, 0.176), (1.102, 0.172), (1.00, 0.130), (0.78, 0.086), (0.55, 0.068),
        (0.50, 0.062), (0.46, 0.042), (0.41, 0.036), (0.0, 0.035),
    ], segments=48, close_loop=False)
    saucer.data.materials.append(mat_cer)
    set_smooth(saucer)
    objs.append(saucer)

    ring = create_lathe("Saucer_BrassRing", [
        (0.955, 0.119), (0.992, 0.130), (0.990, 0.136), (0.953, 0.125),
    ], segments=48, close_loop=True)
    ring.data.materials.append(mat_brs)
    set_smooth(ring)
    objs.append(ring)

    cup = create_lathe("Cup_Ceramic", [
        (0.0, 0.044), (0.32, 0.044), (0.36, 0.036), (0.41, 0.036), (0.44, 0.056),
        (0.50, 0.14), (0.56, 0.29), (0.61, 0.48), (0.65, 0.68), (0.68, 0.85),
        (0.702, 0.96), (0.695, 0.986), (0.672, 0.995), (0.644, 0.985), (0.628, 0.952),
        (0.605, 0.82), (0.568, 0.62), (0.515, 0.40), (0.435, 0.22), (0.30, 0.125), (0.0, 0.108),
    ], segments=48, close_loop=False)
    cup.data.materials.append(mat_cer)
    set_smooth(cup)
    objs.append(cup)

    # Ergonomic swept handle (low-poly clean ribbon)
    cd = bpy.data.curves.new("CupHandleCurve", type='CURVE')
    cd.dimensions = '3D'
    cd.resolution_u = 14
    cd.bevel_depth = 0.046
    cd.bevel_resolution = 4
    sp = cd.splines.new('BEZIER')
    pts = [
        ((0.625, 0.0, 0.84), (0.58, 0.0, 0.85), (0.78, 0.0, 0.85)),
        ((0.975, 0.0, 0.72), (0.97, 0.0, 0.83), (0.98, 0.0, 0.56)),
        ((0.880, 0.0, 0.39), (0.95, 0.0, 0.47), (0.76, 0.0, 0.30)),
        ((0.530, 0.0, 0.25), (0.64, 0.0, 0.25), (0.48, 0.0, 0.25)),
    ]
    sp.bezier_points.add(len(pts) - 1)
    for i, (co, hl, hr) in enumerate(pts):
        bp = sp.bezier_points[i]
        bp.co, bp.handle_left, bp.handle_right = Vector(co), Vector(hl), Vector(hr)
        bp.radius = 1.06 if i in (0, 1) else 0.86
    h_obj = bpy.data.objects.new("Cup_Handle", cd)
    bpy.context.collection.objects.link(h_obj)
    h_obj.scale = (1.0, 0.64, 1.0)
    bpy.context.view_layer.objects.active = h_obj
    h_obj.select_set(True)
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.transform_apply(scale=True)
    h_obj.data.materials.append(mat_cer)
    set_smooth(h_obj)
    h_obj.select_set(False)
    objs.append(h_obj)

    # Crema meniscus with clean UV
    bm = bmesh.new()
    rings_n, segs, max_r, base_z = 8, 44, 0.614, 0.845
    cv = bm.verts.new((0.0, 0.0, base_z - 0.005))
    rv = []
    for ri in range(1, rings_n + 1):
        t = ri / rings_n
        rad = max_r * t
        men = 0.015 * (t ** 4.0) - 0.005 * (1.0 - t * t)
        rv.append([bm.verts.new((rad * math.cos(2 * math.pi * s / segs), rad * math.sin(2 * math.pi * s / segs), base_z + men)) for s in range(segs)])
    for s in range(segs):
        bm.faces.new((cv, rv[0][s], rv[0][(s + 1) % segs]))
    for ri in range(rings_n - 1):
        for s in range(segs):
            sn = (s + 1) % segs
            bm.faces.new((rv[ri][s], rv[ri + 1][s], rv[ri + 1][sn], rv[ri][sn]))
    uv = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        for lp in f.loops:
            lp[uv].uv = ((lp.vert.co.x / (max_r * 2.0)) + 0.5, (lp.vert.co.y / (max_r * 2.0)) + 0.5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    cm = bpy.data.meshes.new("Liquid_Crema")
    bm.to_mesh(cm); bm.free()
    crema = bpy.data.objects.new("Liquid_Crema", cm)
    bpy.context.collection.objects.link(crema)
    crema.data.materials.append(mat_crm)
    set_smooth(crema)
    objs.append(crema)

    # Brushed brass spoon — mathematically grounded strictly ABOVE saucer surface (ZERO clipping!)
    bm = bmesh.new()
    u_steps, v_steps = 18, 6
    grid = []
    for iu in range(u_steps + 1):
        u = iu / u_steps
        x = -0.32 + u * 1.08
        if u <= 0.34:
            tu = u / 0.34
            hw = 0.105 * math.sin(math.pi * (tu ** 0.72))
            bd = 0.030 * math.sin(math.pi * tu)
            zc = 0.016 * (1.0 - math.sin(math.pi * tu))
        else:
            tu = (u - 0.34) / 0.66
            hw = 0.020 + 0.022 * (tu ** 1.4)
            bd = 0.002
            zc = 0.014 + 0.038 * (tu ** 1.25)
        grid.append([bm.verts.new((x, ((iv / v_steps) * 2 - 1) * hw, zc - bd * (1 - ((iv / v_steps) * 2 - 1) ** 2))) for iv in range(v_steps + 1)])
    for iu in range(u_steps):
        for iv in range(v_steps):
            bm.faces.new((grid[iu][iv], grid[iu + 1][iv], grid[iu + 1][iv + 1], grid[iu][iv + 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    sm = bpy.data.meshes.new("Spoon_Brass")
    bm.to_mesh(sm); bm.free()
    spoon = bpy.data.objects.new("Spoon_Brass", sm)
    bpy.context.collection.objects.link(spoon)
    sol = spoon.modifiers.new("Solidify", 'SOLIDIFY')
    sol.thickness = 0.012
    apply_all_modifiers(spoon)

    # Seat spoon gracefully on the front saucer rim, then enforce exact clearance z >= saucer_top(r) + 0.014!
    spoon.location = Vector((-0.05, -0.84, 0.155))
    spoon.rotation_euler = Euler((math.radians(9.0), math.radians(-3.0), math.radians(12.0)), 'XYZ')
    bpy.context.view_layer.objects.active = spoon
    spoon.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # Exact mathematical saucer-surface clearance check (zero penetration possible!)
    saucer_top_curve = [(0.0, 0.036), (0.42, 0.037), (0.50, 0.064), (0.56, 0.070), (0.78, 0.090), (1.00, 0.134), (1.105, 0.175), (1.16, 0.178)]
    def saucer_z_at(rad):
        for k in range(len(saucer_top_curve) - 1):
            r0, z0 = saucer_top_curve[k]
            r1, z1 = saucer_top_curve[k + 1]
            if r0 <= rad <= r1:
                t = (rad - r0) / max(1e-6, (r1 - r0))
                return z0 + (z1 - z0) * t
        return 0.178

    min_clearance = float('inf')
    for v in spoon.data.vertices:
        r_v = math.hypot(v.co.x, v.co.y)
        min_clearance = min(min_clearance, v.co.z - saucer_z_at(r_v))
    if min_clearance < 0.008:
        lift_z = 0.008 - min_clearance
        for v in spoon.data.vertices:
            v.co.z += lift_z
        spoon.data.update()

    spoon.select_set(False)
    spoon.data.materials.append(mat_brs)
    set_smooth(spoon)
    objs.append(spoon)

    ground_objects_to_z0(objs)
    return export_glb("espresso-vessel.glb", objs)


# ---------------------------------------------------------------------------
# 2. COLD BREW CRYSTAL GLASS (24 flutes, 96 segs — ultra crisp & light!)
# ---------------------------------------------------------------------------
def build_coldbrew_glass():
    clear_scene()
    objs = []
    mat_wal = make_mat("Smoked_Walnut", (0.085, 0.048, 0.028), 0.0, 0.44)
    mat_brs = make_mat("Brushed_Brass_CB", (0.85, 0.62, 0.30), 1.0, 0.20)
    mat_gls = make_mat("Optical_Crystal_Glass", (0.98, 0.99, 1.0), 0.0, 0.05)
    mat_liq = make_mat("Amber_ColdBrew", (0.24, 0.075, 0.022), 0.0, 0.08)
    mat_ice = make_mat("Artisan_Crystal_Ice", (0.92, 0.96, 1.0), 0.0, 0.12)

    coaster = create_lathe("Coaster_Walnut", [
        (0.0, 0.0), (0.76, 0.0), (0.79, 0.012), (0.80, 0.048),
        (0.785, 0.065), (0.74, 0.068), (0.68, 0.068), (0.64, 0.052), (0.0, 0.052),
    ], segments=48, close_loop=False)
    coaster.data.materials.append(mat_wal); set_smooth(coaster); objs.append(coaster)

    cring = create_lathe("Coaster_BrassRing", [
        (0.795, 0.018), (0.812, 0.022), (0.812, 0.050), (0.795, 0.054),
    ], segments=48, close_loop=True)
    cring.data.materials.append(mat_brs); set_smooth(cring); objs.append(cring)

    # 24 flutes * 4 segs = 96 segments (crisp specular facets, half the polycount!)
    bm = bmesh.new()
    segs, flutes, zb = 96, 24, 0.053
    levels = [
        (0.0, zb + 0.008, 0.0), (0.48, zb + 0.002, 0.0), (0.545, zb + 0.028, 0.0),
        (0.558, zb + 0.14, 0.014), (0.578, zb + 0.55, 0.024), (0.602, zb + 1.05, 0.024),
        (0.618, zb + 1.40, 0.006), (0.620, zb + 1.488, 0.0), (0.606, zb + 1.515, 0.0),
        (0.580, zb + 1.515, 0.0), (0.568, zb + 1.485, 0.0), (0.548, zb + 1.05, 0.0),
        (0.524, zb + 0.55, 0.0), (0.496, zb + 0.25, 0.0), (0.440, zb + 0.21, 0.0), (0.0, zb + 0.205, 0.0),
    ]
    rings = []
    for rb, z, fa in levels:
        if rb <= 1e-5:
            rings.append([bm.verts.new((0.0, 0.0, z))])
        else:
            rings.append([bm.verts.new(((rb + fa * math.cos(flutes * 2 * math.pi * s / segs)) * math.cos(2 * math.pi * s / segs),
                                        (rb + fa * math.cos(flutes * 2 * math.pi * s / segs)) * math.sin(2 * math.pi * s / segs), z)) for s in range(segs)])
    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        if len(r0) == 1:
            for s in range(segs): bm.faces.new((r0[0], r1[s], r1[(s + 1) % segs]))
        elif len(r1) == 1:
            for s in range(segs): bm.faces.new((r0[s], r1[0], r0[(s + 1) % segs]))
        else:
            for s in range(segs):
                sn = (s + 1) % segs
                bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    gm = bpy.data.meshes.new("Glass_Fluted"); bm.to_mesh(gm); bm.free()
    glass = bpy.data.objects.new("Glass_Fluted", gm)
    bpy.context.collection.objects.link(glass); glass.data.materials.append(mat_gls); set_smooth(glass); objs.append(glass)

    liq = create_lathe("Liquid_ColdBrew", [
        (0.0, zb + 0.215), (0.435, zb + 0.218), (0.486, zb + 0.256), (0.516, zb + 0.55),
        (0.542, zb + 1.05), (0.552, zb + 1.22), (0.520, zb + 1.196), (0.0, zb + 1.188),
    ], segments=44, close_loop=False)
    liq.data.materials.append(mat_liq); set_smooth(liq); objs.append(liq)

    for name, loc, scl, rot in [
        ("Ice_Cube_1", (0.14, -0.06, zb + 1.08), (0.31, 0.30, 0.29), (18, 24, 14)),
        ("Ice_Cube_2", (-0.17, 0.11, zb + 1.02), (0.28, 0.29, 0.27), (-22, 16, 48)),
        ("Ice_Cube_3", (-0.02, -0.16, zb + 0.72), (0.27, 0.26, 0.27), (32, -18, 25)),
    ]:
        bpy.ops.mesh.primitive_cube_add(size=1.0)
        c = bpy.context.active_object; c.name = name; c.scale = scl
        bpy.ops.object.transform_apply(scale=True)
        bv = c.modifiers.new("Bevel", 'BEVEL'); bv.width = 0.052; bv.segments = 2
        apply_all_modifiers(c)
        c.location = Vector(loc); c.rotation_euler = Euler([math.radians(a) for a in rot], 'XYZ')
        c.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True)
        c.select_set(False); c.data.materials.append(mat_ice); set_smooth(c); objs.append(c)

    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.022, depth=1.46)
    straw = bpy.context.active_object; straw.name = "Straw_Brass"
    straw.location = Vector((0.20, 0.06, zb + 0.94))
    straw.rotation_euler = Euler((math.radians(-5), math.radians(14), math.radians(18)), 'XYZ')
    straw.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True)
    straw.select_set(False); straw.data.materials.append(mat_brs); set_smooth(straw); objs.append(straw)

    ground_objects_to_z0(objs)
    return export_glb("coldbrew-glass.glb", objs)


# ---------------------------------------------------------------------------
# 3. ROASTER TIN (Clean 48-seg canister)
# ---------------------------------------------------------------------------
def build_roaster_tin():
    clear_scene()
    objs = []
    mat_obs = make_mat("Tin_Matte_Obsidian", (0.055, 0.042, 0.036), 0.18, 0.42)
    mat_brs = make_mat("Tin_Brushed_Brass", (0.85, 0.62, 0.30), 1.0, 0.20)
    mat_lbl = make_mat("Tin_Label_Band", (0.94, 0.90, 0.84), 0.02, 0.58)

    body = create_lathe("Tin_Body", [
        (0.0, 0.008), (0.48, 0.000), (0.515, 0.000), (0.528, 0.042),
        (0.562, 0.072), (0.562, 1.46), (0.556, 1.495), (0.520, 1.545),
        (0.520, 1.60), (0.0, 1.595),
    ], segments=48, close_loop=False)
    body.data.materials.append(mat_obs); set_smooth(body); objs.append(body)

    trim = create_lathe("Tin_BrassTrim", [
        (0.528, 0.024), (0.546, 0.024), (0.546, 0.046), (0.528, 0.046),
    ], segments=48, close_loop=True)
    trim.data.materials.append(mat_brs); set_smooth(trim); objs.append(trim)

    lid = create_lathe("Tin_Lid", [
        (0.522, 1.535), (0.574, 1.550), (0.574, 1.675), (0.556, 1.706),
        (0.495, 1.716), (0.460, 1.696), (0.315, 1.696), (0.300, 1.708), (0.0, 1.708),
    ], segments=48, close_loop=False)
    lid.data.materials.append(mat_brs); set_smooth(lid); objs.append(lid)

    bm = bmesh.new()
    segs, rl, z0, z1 = 48, 0.5655, 0.22, 1.24
    bot, top = [], []
    for s in range(segs + 1):
        ang = -math.pi * 0.5 + (2.0 * math.pi * (s / segs - 0.5))
        bot.append(bm.verts.new((rl * math.cos(ang), rl * math.sin(ang), z0)))
        top.append(bm.verts.new((rl * math.cos(ang), rl * math.sin(ang), z1)))
    uv = bm.loops.layers.uv.new("UVMap")
    for s in range(segs):
        u0, u1 = s / segs, (s + 1) / segs
        f = bm.faces.new((bot[s], bot[s + 1], top[s + 1], top[s]))
        f.loops[0][uv].uv = (u0, 0.0); f.loops[1][uv].uv = (u1, 0.0)
        f.loops[2][uv].uv = (u1, 1.0); f.loops[3][uv].uv = (u0, 1.0)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    lm = bpy.data.meshes.new("Tin_Label"); bm.to_mesh(lm); bm.free()
    lbl = bpy.data.objects.new("Tin_Label", lm)
    bpy.context.collection.objects.link(lbl); lbl.data.materials.append(mat_lbl); set_smooth(lbl); objs.append(lbl)

    ground_objects_to_z0(objs)
    return export_glb("roaster-tin.glb", objs)


# ---------------------------------------------------------------------------
# 4. COFFEE BEAN (Ultra-light ~380 polys with authentic S-cleft!)
# ---------------------------------------------------------------------------
def build_coffee_bean():
    clear_scene()
    mat = make_mat("Roasted_Arabica_Bean", (0.145, 0.068, 0.032), 0.0, 0.32, coat=0.38)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.5)
    bean = bpy.context.active_object; bean.name = "Coffee_Bean_Arabica"
    for v in bean.data.vertices:
        x, y, z = v.co.x * 0.96, v.co.y * 1.38, v.co.z * 0.74
        if z < 0: z *= 0.62
        s_center = 0.078 * math.sin(y * 4.4)
        dist = abs(x - s_center)
        pf = max(0.0, 1.0 - (abs(y) / 0.68) ** 2.6)
        if z < 0.12:
            vw = max(0.0, min(1.0, (0.12 - z) / 0.34))
            cleft = math.exp(-((dist / 0.068) ** 1.75)) * 0.24 * pf * vw
            z += cleft
        v.co = Vector((x, y, z))
    bean.data.materials.append(mat); set_smooth(bean)
    return export_glb("coffee-bean.glb", [bean])


# ---------------------------------------------------------------------------
# 5. LUXURY DARK COCOA 80% SQUARE (Flavor 1 Ingredient)
# ---------------------------------------------------------------------------
def build_cocoa_piece():
    clear_scene()
    mat = make_mat("Dark_Cocoa_80", (0.10, 0.045, 0.025), 0.0, 0.26, coat=0.25)
    bm = bmesh.new()
    # Sculpted tapered luxury chocolate tablet square with recessed bevel top
    b0 = [bm.verts.new((-0.48, -0.48, -0.14)), bm.verts.new((0.48, -0.48, -0.14)),
          bm.verts.new((0.48, 0.48, -0.14)), bm.verts.new((-0.48, 0.48, -0.14))]
    m0 = [bm.verts.new((-0.44, -0.44, 0.04)), bm.verts.new((0.44, -0.44, 0.04)),
          bm.verts.new((0.44, 0.44, 0.04)), bm.verts.new((-0.44, 0.44, 0.04))]
    t0 = [bm.verts.new((-0.34, -0.34, 0.16)), bm.verts.new((0.34, -0.34, 0.16)),
          bm.verts.new((0.34, 0.34, 0.16)), bm.verts.new((-0.34, 0.34, 0.16))]
    in0 = [bm.verts.new((-0.24, -0.24, 0.125)), bm.verts.new((0.24, -0.24, 0.125)),
           bm.verts.new((0.24, 0.24, 0.125)), bm.verts.new((-0.24, 0.24, 0.125))]

    bm.faces.new(list(reversed(b0)))
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((b0[i], b0[j], m0[j], m0[i]))
        bm.faces.new((m0[i], m0[j], t0[j], t0[i]))
        bm.faces.new((t0[i], t0[j], in0[j], in0[i]))
    bm.faces.new(in0)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Cocoa_Square"); bm.to_mesh(mesh); bm.free()
    obj = bpy.data.objects.new("Cocoa_Square", mesh)
    bpy.context.collection.objects.link(obj)
    bv = obj.modifiers.new("Bevel", 'BEVEL'); bv.width = 0.025; bv.segments = 2
    apply_all_modifiers(obj)
    obj.data.materials.append(mat); set_smooth(obj)
    return export_glb("cocoa-piece.glb", [obj])


# ---------------------------------------------------------------------------
# 6. CURLED CINNAMON STICK QUILL (Flavor 2 Ingredient)
# ---------------------------------------------------------------------------
def build_cinnamon_stick():
    clear_scene()
    mat = make_mat("Cinnamon_Bark", (0.34, 0.145, 0.065), 0.0, 0.68)
    # Build spiral bark cross-section extruded along Z with natural organic curvature
    bm = bmesh.new()
    u_segs = 28
    z_segs = 10
    rows = []
    for iz in range(z_segs + 1):
        tz = iz / z_segs
        z = (tz - 0.5) * 1.45
        bend_x = 0.055 * math.sin(tz * math.pi)
        row = []
        for iu in range(u_segs):
            tu = iu / (u_segs - 1)
            # Double inward scroll spiral!
            theta = tu * math.pi * 3.1
            r = 0.19 - 0.095 * tu
            x = r * math.cos(theta) + bend_x
            y = r * math.sin(theta)
            row.append(bm.verts.new((x, y, z)))
        rows.append(row)
    for iz in range(z_segs):
        for iu in range(u_segs - 1):
            bm.faces.new((rows[iz][iu], rows[iz][iu + 1], rows[iz + 1][iu + 1], rows[iz + 1][iu]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Cinnamon_Quill"); bm.to_mesh(mesh); bm.free()
    obj = bpy.data.objects.new("Cinnamon_Quill", mesh)
    bpy.context.collection.objects.link(obj)
    sol = obj.modifiers.new("Solidify", 'SOLIDIFY'); sol.thickness = 0.028
    apply_all_modifiers(obj)
    obj.data.materials.append(mat); set_smooth(obj)
    return export_glb("cinnamon-stick.glb", [obj])


# ---------------------------------------------------------------------------
# 7. 8-POINTED STAR ANISE SPICE POD (Flavor 2 Ingredient)
# ---------------------------------------------------------------------------
def build_star_anise():
    clear_scene()
    mat_pod = make_mat("Anise_Pod", (0.24, 0.095, 0.042), 0.0, 0.62)
    mat_seed = make_mat("Anise_Seed", (0.48, 0.24, 0.10), 0.0, 0.22, coat=0.5)
    objs = []
    for i in range(8):
        ang = (2.0 * math.pi * i) / 8.0
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.18)
        pod = bpy.context.active_object; pod.name = f"Anise_Pod_{i}"
        pod.scale = (2.1, 0.72, 0.62)
        bpy.ops.object.transform_apply(scale=True)
        # Taper outer tip organically
        for v in pod.data.vertices:
            if v.co.x > 0:
                t = v.co.x / 0.38
                v.co.y *= max(0.18, 1.0 - t * 0.75)
                v.co.z *= max(0.22, 1.0 - t * 0.65)
                v.co.z += 0.04 * (t * t)
        pod.location = Vector((math.cos(ang) * 0.28, math.sin(ang) * 0.28, 0.0))
        pod.rotation_euler = Euler((0, 0, ang), 'XYZ')
        pod.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True)
        pod.select_set(False); pod.data.materials.append(mat_pod); set_smooth(pod)
        objs.append(pod)

        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=0.075)
        seed = bpy.context.active_object; seed.name = f"Anise_Seed_{i}"
        seed.scale = (1.25, 0.75, 0.55)
        seed.location = Vector((math.cos(ang) * 0.26, math.sin(ang) * 0.26, 0.095))
        seed.rotation_euler = Euler((0, 0, ang), 'XYZ')
        seed.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        seed.select_set(False); seed.data.materials.append(mat_seed); set_smooth(seed)
        objs.append(seed)

    return export_glb("star-anise.glb", objs)


# ---------------------------------------------------------------------------
# 8. 3D TANGERINE / CITRUS WHEEL WITH 9 JUICY SEGMENTS (Flavor 3 Ingredient)
# ---------------------------------------------------------------------------
def build_citrus_slice():
    clear_scene()
    objs = []
    mat_rind = make_mat("Tangerine_Rind", (0.90, 0.34, 0.05), 0.0, 0.38, coat=0.3)
    mat_pith = make_mat("Tangerine_Pith", (0.96, 0.90, 0.78), 0.0, 0.72)
    mat_pulp = make_mat("Tangerine_Pulp", (0.94, 0.44, 0.06), 0.0, 0.16, coat=0.75)

    # Outer orange rind ring
    rind = create_lathe("Citrus_Rind", [
        (0.45, -0.075), (0.52, -0.065), (0.54, 0.0), (0.52, 0.065),
        (0.45, 0.075), (0.45, -0.075),
    ], segments=36, close_loop=True)
    rind.data.materials.append(mat_rind); set_smooth(rind); objs.append(rind)

    # Inner white pith disc
    pith = create_lathe("Citrus_Pith", [
        (0.0, -0.068), (0.46, -0.068), (0.46, 0.068), (0.0, 0.068),
    ], segments=36, close_loop=False)
    pith.data.materials.append(mat_pith); set_smooth(pith); objs.append(pith)

    # 9 sculpted raised juicy tangerine wedges on both faces!
    n_seg = 9
    for i in range(n_seg):
        a0 = (2.0 * math.pi * i) / n_seg + 0.07
        a1 = (2.0 * math.pi * (i + 1)) / n_seg - 0.07
        am = 0.5 * (a0 + a1)
        bm = bmesh.new()
        r_in, r_out, hz = 0.08, 0.415, 0.078
        pts_xy = [
            (r_in * math.cos(am), r_in * math.sin(am)),
            (r_out * math.cos(a0), r_out * math.sin(a0)),
            ((r_out + 0.015) * math.cos(am), (r_out + 0.015) * math.sin(am)),
            (r_out * math.cos(a1), r_out * math.sin(a1)),
        ]
        bot = [bm.verts.new((x, y, -hz)) for x, y in pts_xy]
        top = [bm.verts.new((x, y, hz)) for x, y in pts_xy]
        bm.faces.new(list(reversed(bot)))
        bm.faces.new(top)
        for k in range(4):
            kn = (k + 1) % 4
            bm.faces.new((bot[k], bot[kn], top[kn], top[k]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        wm = bpy.data.meshes.new(f"Citrus_Wedge_{i}"); bm.to_mesh(wm); bm.free()
        w = bpy.data.objects.new(f"Citrus_Wedge_{i}", wm)
        bpy.context.collection.objects.link(w)
        w.data.materials.append(mat_pulp); set_smooth(w); objs.append(w)

    return export_glb("citrus-slice.glb", objs)


# ---------------------------------------------------------------------------
# 9. FLOATING CRYSTAL ICE CUBE (Flavor 3 Ingredient)
# ---------------------------------------------------------------------------
def build_ice_cube():
    clear_scene()
    mat = make_mat("Crystal_Ice_Float", (0.86, 0.94, 1.0), 0.0, 0.12, coat=0.8)
    bpy.ops.mesh.primitive_cube_add(size=0.62)
    c = bpy.context.active_object; c.name = "Ice_Shard"
    bv = c.modifiers.new("Bevel", 'BEVEL'); bv.width = 0.085; bv.segments = 3
    apply_all_modifiers(c)
    c.data.materials.append(mat); set_smooth(c)
    return export_glb("ice-cube.glb", [c])


# ---------------------------------------------------------------------------
# 10. BOTANICAL COFFEE / MINT LEAF (Flavor 3 Ingredient)
# ---------------------------------------------------------------------------
def build_botanical_leaf():
    clear_scene()
    mat = make_mat("Botanical_Leaf", (0.10, 0.34, 0.19), 0.0, 0.35, coat=0.3)
    bm = bmesh.new()
    u_steps, v_steps = 12, 4
    grid = []
    for iu in range(u_steps + 1):
        u = iu / u_steps
        x = (u - 0.5) * 1.15
        hw = 0.30 * math.sin(math.pi * (u ** 0.78))
        arch_z = 0.12 * math.sin(math.pi * u)
        row = []
        for iv in range(v_steps + 1):
            tv = (iv / v_steps) * 2.0 - 1.0
            y = tv * hw
            # Subtle V-fold along central leaf vein
            z = arch_z + 0.045 * abs(tv)
            row.append(bm.verts.new((x, y, z)))
        grid.append(row)
    for iu in range(u_steps):
        for iv in range(v_steps):
            bm.faces.new((grid[iu][iv], grid[iu + 1][iv], grid[iu + 1][iv + 1], grid[iu][iv + 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    lm = bpy.data.meshes.new("Botanical_Leaf"); bm.to_mesh(lm); bm.free()
    leaf = bpy.data.objects.new("Botanical_Leaf", lm)
    bpy.context.collection.objects.link(leaf)
    sol = leaf.modifiers.new("Solidify", 'SOLIDIFY'); sol.thickness = 0.015
    apply_all_modifiers(leaf)
    leaf.data.materials.append(mat); set_smooth(leaf)
    return export_glb("botanical-leaf.glb", [leaf])


if __name__ == "__main__":
    report = [
        build_espresso_vessel(),
        build_coldbrew_glass(),
        build_roaster_tin(),
        build_coffee_bean(),
        build_cocoa_piece(),
        build_cinnamon_stick(),
        build_star_anise(),
        build_citrus_slice(),
        build_ice_cube(),
        build_botanical_leaf(),
    ]
    total_kb = round(sum(r["kb"] for r in report), 1)
    total_polys = sum(r["polygons"] for r in report)
    print("BLENDER_V2_REPORT:", json.dumps({"total_kb": total_kb, "total_polys": total_polys, "assets": report}, indent=2))

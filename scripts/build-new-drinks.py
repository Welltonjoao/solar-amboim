"""
Solar Amboim & Café Mutamba — New Photorealistic Blender 5.3 Drink Models Extension
Adds 6 cinema-grade, lightweight 60fps PBR GLB assets while keeping all 10 existing models intact:
  11. goblet-ruby.glb         (Footed crystal tulip goblet, vibrant ruby hibiscus juice, ice, bamboo straw, notched lime slice on rim)
  12. pineapple-glass.glb     (Tall tapered juice glass, golden pineapple nectar, frothy foam crown, bamboo straw, 3D pineapple wedge on rim)
  13. blue-layered-glass.glb  (Tall cylindrical highball on light oak coaster, UV-mapped two-layer liquid for electric blue/gold GLSL shader, crystal ice)
  14. lime-slice.glb          (3D fresh green lime wheel with rind, pith & 8 juicy segments)
  15. pineapple-wedge.glb     (3D sculpted golden pineapple triangle chunk with diamond-textured rind)
  16. berry-cluster.glb       (Sculpted glossy ruby raspberry/hibiscus drupelet cluster)
"""

import bpy
import bmesh
import json
import math
import os
from mathutils import Vector, Euler

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MODELS_DIR = os.path.join(ROOT_DIR, "public", "models")
os.makedirs(MODELS_DIR, exist_ok=True)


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


def make_mat(name, color, metallic=0.0, roughness=0.45, coat=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    return mat


def create_lathe(name, profile_rz, segments=44, close_loop=True, uv_vertical=False):
    bm = bmesh.new()
    rings = []
    zs = [z for _, z in profile_rz]
    z_min, z_max = min(zs), max(zs)
    z_span = max(1e-5, z_max - z_min)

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

    if uv_vertical:
        uv = bm.loops.layers.uv.new("UVMap")
        for f in bm.faces:
            for lp in f.loops:
                co = lp.vert.co
                u = (math.atan2(co.y, co.x) / (2.0 * math.pi)) + 0.5
                v = (co.z - z_min) / z_span
                lp[uv].uv = (u, v)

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


def make_lime_wheel_objects(prefix, mat_rind, mat_pith, mat_pulp, scale=1.0):
    objs = []
    rind = create_lathe(f"{prefix}_Rind", [
        (0.42 * scale, -0.065 * scale), (0.49 * scale, -0.055 * scale),
        (0.51 * scale, 0.0), (0.49 * scale, 0.055 * scale),
        (0.42 * scale, 0.065 * scale), (0.42 * scale, -0.065 * scale),
    ], segments=32, close_loop=True)
    rind.data.materials.append(mat_rind); set_smooth(rind); objs.append(rind)

    pith = create_lathe(f"{prefix}_Pith", [
        (0.0, -0.058 * scale), (0.43 * scale, -0.058 * scale),
        (0.43 * scale, 0.058 * scale), (0.0, 0.058 * scale),
    ], segments=32, close_loop=False)
    pith.data.materials.append(mat_pith); set_smooth(pith); objs.append(pith)

    n_seg = 8
    for i in range(n_seg):
        a0 = (2.0 * math.pi * i) / n_seg + 0.08
        a1 = (2.0 * math.pi * (i + 1)) / n_seg - 0.08
        am = 0.5 * (a0 + a1)
        bm = bmesh.new()
        ri, ro, hz = 0.07 * scale, 0.385 * scale, 0.068 * scale
        pts = [
            (ri * math.cos(am), ri * math.sin(am)),
            (ro * math.cos(a0), ro * math.sin(a0)),
            ((ro + 0.012 * scale) * math.cos(am), (ro + 0.012 * scale) * math.sin(am)),
            (ro * math.cos(a1), ro * math.sin(a1)),
        ]
        bot = [bm.verts.new((x, y, -hz)) for x, y in pts]
        top = [bm.verts.new((x, y, hz)) for x, y in pts]
        bm.faces.new(list(reversed(bot))); bm.faces.new(top)
        for k in range(4):
            kn = (k + 1) % 4
            bm.faces.new((bot[k], bot[kn], top[kn], top[k]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        wm = bpy.data.meshes.new(f"{prefix}_Wedge_{i}"); bm.to_mesh(wm); bm.free()
        w = bpy.data.objects.new(f"{prefix}_Wedge_{i}", wm)
        bpy.context.collection.objects.link(w)
        w.data.materials.append(mat_pulp); set_smooth(w); objs.append(w)
    return objs


def make_pineapple_wedge_objects(prefix, mat_flesh, mat_rind, scale=1.0):
    """Sculpts an authentic curved triangular pineapple slice with golden flesh & textured rind."""
    objs = []
    # 72-degree golden pineapple sector with thickness
    bm = bmesh.new()
    ang_span = math.radians(66)
    steps = 10
    r_in, r_out, hz = 0.04 * scale, 0.62 * scale, 0.105 * scale

    top_in = bm.verts.new((0.0, 0.0, hz))
    bot_in = bm.verts.new((0.0, 0.0, -hz))
    top_arc, bot_arc = [], []
    for i in range(steps + 1):
        a = -ang_span * 0.5 + (ang_span * i) / steps
        x, y = r_out * math.cos(a), r_out * math.sin(a)
        top_arc.append(bm.verts.new((x, y, hz * 0.92)))
        bot_arc.append(bm.verts.new((x, y, -hz * 0.92)))

    for i in range(steps):
        bm.faces.new((top_in, top_arc[i], top_arc[i + 1]))
        bm.faces.new((bot_in, bot_arc[i + 1], bot_arc[i]))
        bm.faces.new((bot_arc[i], bot_arc[i + 1], top_arc[i + 1], top_arc[i]))
    # Two radial side faces
    bm.faces.new((bot_in, bot_arc[0], top_arc[0], top_in))
    bm.faces.new((bot_in, top_in, top_arc[-1], bot_arc[-1]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    fm = bpy.data.meshes.new(f"{prefix}_Flesh"); bm.to_mesh(fm); bm.free()
    flesh = bpy.data.objects.new(f"{prefix}_Flesh", fm)
    bpy.context.collection.objects.link(flesh)
    bv = flesh.modifiers.new("Bevel", 'BEVEL'); bv.width = 0.018 * scale; bv.segments = 2
    apply_all_modifiers(flesh)
    flesh.data.materials.append(mat_flesh); set_smooth(flesh); objs.append(flesh)

    # Outer golden-brown pineapple rind strip along the curved outer arc
    bm2 = bmesh.new()
    r0, r1 = r_out * 0.96, r_out * 1.045
    t_in, b_in, t_out, b_out = [], [], [], []
    for i in range(steps + 1):
        a = -ang_span * 0.5 + (ang_span * i) / steps
        bump = 0.012 * scale * (1 if i % 2 == 0 else -1)
        t_in.append(bm2.verts.new((r0 * math.cos(a), r0 * math.sin(a), hz * 0.88)))
        b_in.append(bm2.verts.new((r0 * math.cos(a), r0 * math.sin(a), -hz * 0.88)))
        t_out.append(bm2.verts.new(((r1 + bump) * math.cos(a), (r1 + bump) * math.sin(a), hz * 0.86)))
        b_out.append(bm2.verts.new(((r1 + bump) * math.cos(a), (r1 + bump) * math.sin(a), -hz * 0.86)))
    for i in range(steps):
        bm2.faces.new((b_out[i], b_out[i + 1], t_out[i + 1], t_out[i]))
        bm2.faces.new((t_in[i], t_out[i], t_out[i + 1], t_in[i + 1]))
        bm2.faces.new((b_in[i + 1], b_out[i + 1], b_out[i], b_in[i]))
    bmesh.ops.recalc_face_normals(bm2, faces=bm2.faces)
    rm = bpy.data.meshes.new(f"{prefix}_Rind"); bm2.to_mesh(rm); bm2.free()
    rind = bpy.data.objects.new(f"{prefix}_Rind", rm)
    bpy.context.collection.objects.link(rind)
    rind.data.materials.append(mat_rind); set_smooth(rind); objs.append(rind)
    return objs


# ---------------------------------------------------------------------------
# 11. FOOTED CRYSTAL RUBY HIBISCUS GOBLET (Photo 1 exact silhouette!)
# ---------------------------------------------------------------------------
def build_goblet_ruby():
    clear_scene()
    objs = []
    mat_glass = make_mat("Goblet_Crystal", (0.98, 0.99, 1.0), 0.0, 0.05)
    mat_ruby = make_mat("Liquid_Ruby", (0.78, 0.03, 0.19), 0.0, 0.08, coat=0.7)
    mat_foam = make_mat("Foam_Ruby", (0.96, 0.64, 0.72), 0.0, 0.45)
    mat_ice = make_mat("Ice_Ruby", (0.96, 0.85, 0.90), 0.0, 0.10)
    mat_straw = make_mat("Straw_Bamboo", (0.74, 0.57, 0.39), 0.0, 0.56)
    mat_lrind = make_mat("Lime_Rind", (0.38, 0.58, 0.12), 0.0, 0.36)
    mat_lpith = make_mat("Lime_Pith", (0.96, 0.95, 0.85), 0.0, 0.72)
    mat_lpulp = make_mat("Lime_Pulp", (0.76, 0.88, 0.36), 0.0, 0.18, coat=0.6)

    # Footed tulip goblet (Z=0.0 .. 1.92)
    goblet = create_lathe("Glass_Goblet", [
        # Heavy round foot
        (0.0, 0.012), (0.42, 0.004), (0.46, 0.000), (0.49, 0.015), (0.48, 0.055),
        (0.36, 0.095), (0.20, 0.145),
        # Sculpted stem & collar knob
        (0.145, 0.21), (0.165, 0.29), (0.135, 0.35),
        # Graceful tall tulip bowl
        (0.24, 0.44), (0.34, 0.62), (0.43, 0.88), (0.49, 1.18),
        (0.535, 1.48), (0.565, 1.76), (0.575, 1.89),
        # Rounded crystal lip
        (0.562, 1.92), (0.532, 1.92), (0.520, 1.88),
        # Inner cavity
        (0.492, 1.50), (0.440, 1.16), (0.375, 0.86), (0.285, 0.60), (0.18, 0.45), (0.0, 0.42),
    ], segments=48, close_loop=False)
    goblet.data.materials.append(mat_glass); set_smooth(goblet); objs.append(goblet)

    # Vibrant Ruby Hibiscus Liquid
    ruby = create_lathe("Liquid_Ruby", [
        (0.0, 0.43), (0.17, 0.46), (0.275, 0.61), (0.365, 0.87),
        (0.430, 1.17), (0.482, 1.50), (0.506, 1.71), (0.470, 1.69), (0.0, 1.685),
    ], segments=44, close_loop=False)
    ruby.data.materials.append(mat_ruby); set_smooth(ruby); objs.append(ruby)

    # Delicate frothy ruby-pink rim foam collar
    foam = create_lathe("Foam_Ruby", [
        (0.34, 1.686), (0.48, 1.692), (0.508, 1.715), (0.495, 1.732), (0.42, 1.720), (0.32, 1.695),
    ], segments=44, close_loop=True)
    foam.data.materials.append(mat_foam); set_smooth(foam); objs.append(foam)

    # 3 floating ice cubes glowing near the ruby meniscus
    for name, loc, scl, rot in [
        ("Ice_Ruby_1", (0.11, -0.05, 1.63), (0.23, 0.22, 0.21), (18, 28, 12)),
        ("Ice_Ruby_2", (-0.15, 0.08, 1.59), (0.22, 0.21, 0.20), (-20, 14, 42)),
        ("Ice_Ruby_3", (0.02, 0.14, 1.48), (0.21, 0.20, 0.20), (26, -18, 22)),
    ]:
        bpy.ops.mesh.primitive_cube_add(size=1.0)
        c = bpy.context.active_object; c.name = name; c.scale = scl
        bpy.ops.object.transform_apply(scale=True)
        bv = c.modifiers.new("Bevel", 'BEVEL'); bv.width = 0.042; bv.segments = 2
        apply_all_modifiers(c)
        c.location = Vector(loc); c.rotation_euler = Euler([math.radians(a) for a in rot], 'XYZ')
        c.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True)
        c.select_set(False); c.data.materials.append(mat_ice); set_smooth(c); objs.append(c)

    # Natural Bamboo Straw (angled neatly on right side)
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.032, depth=1.65)
    straw = bpy.context.active_object; straw.name = "Straw_Bamboo"
    straw.location = Vector((0.18, 0.04, 1.46))
    straw.rotation_euler = Euler((math.radians(-4), math.radians(11), math.radians(12)), 'XYZ')
    straw.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True)
    straw.select_set(False); straw.data.materials.append(mat_straw); set_smooth(straw); objs.append(straw)

    # Fresh Green Lime Slice perched right on the left rim (just like Photo 1!)
    lime_parts = make_lime_wheel_objects("RimLime", mat_lrind, mat_lpith, mat_lpulp, scale=0.68)
    for lp in lime_parts:
        lp.rotation_euler = Euler((math.radians(82), math.radians(-12), math.radians(-18)), 'XYZ')
        lp.location = Vector((-0.52, -0.06, 1.91))
        lp.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True)
        lp.select_set(False)
        objs.append(lp)

    ground_objects_to_z0(objs)
    return export_glb("goblet-ruby.glb", objs)


# ---------------------------------------------------------------------------
# 12. GOLDEN PINEAPPLE JUICE GLASS + FROTHY CROWN + WEDGE ON RIM (Photo 2!)
# ---------------------------------------------------------------------------
def build_pineapple_glass():
    clear_scene()
    objs = []
    mat_glass = make_mat("Pine_Crystal", (0.98, 0.99, 1.0), 0.0, 0.05)
    mat_juice = make_mat("Liquid_Pineapple", (0.96, 0.68, 0.02), 0.0, 0.14, coat=0.5)
    mat_foam = make_mat("Foam_Pineapple", (0.98, 0.93, 0.78), 0.0, 0.52)
    mat_straw = make_mat("Straw_Bamboo_P", (0.76, 0.59, 0.40), 0.0, 0.56)
    mat_pflesh = make_mat("Pine_Flesh", (0.98, 0.78, 0.14), 0.0, 0.24, coat=0.45)
    mat_prind = make_mat("Pine_Rind", (0.58, 0.36, 0.08), 0.0, 0.68)
    mat_coaster = make_mat("Coaster_Stone", (0.88, 0.84, 0.78), 0.0, 0.48)

    # Sculpted ceramic saucer/coaster under glass (like Photo 2!)
    coaster = create_lathe("Coaster_Stone", [
        (0.0, 0.0), (0.72, 0.0), (0.78, 0.022), (0.80, 0.068),
        (0.76, 0.082), (0.64, 0.052), (0.0, 0.048),
    ], segments=44, close_loop=False)
    coaster.data.materials.append(mat_coaster); set_smooth(coaster); objs.append(coaster)

    zb = 0.050
    glass = create_lathe("Glass_Pineapple", [
        (0.0, zb + 0.008), (0.38, zb + 0.002), (0.44, zb + 0.024),
        (0.49, zb + 0.42), (0.55, zb + 0.98), (0.605, zb + 1.52),
        (0.618, zb + 1.62), (0.602, zb + 1.648), (0.574, zb + 1.648),
        (0.560, zb + 1.615), (0.515, zb + 1.05), (0.452, zb + 0.48),
        (0.40, zb + 0.20), (0.0, zb + 0.18),
    ], segments=48, close_loop=False)
    glass.data.materials.append(mat_glass); set_smooth(glass); objs.append(glass)

    juice = create_lathe("Liquid_Pineapple", [
        (0.0, zb + 0.19), (0.39, zb + 0.21), (0.445, zb + 0.49),
        (0.506, zb + 1.05), (0.545, zb + 1.43), (0.0, zb + 1.43),
    ], segments=44, close_loop=False)
    juice.data.materials.append(mat_juice); set_smooth(juice); objs.append(juice)

    # Frothy creamy pineapple top crown (exact Photo 2 detail!)
    foam = create_lathe("Foam_Pineapple", [
        (0.0, zb + 1.425), (0.544, zb + 1.425), (0.556, zb + 1.535),
        (0.548, zb + 1.565), (0.46, zb + 1.548), (0.20, zb + 1.552), (0.0, zb + 1.545),
    ], segments=44, close_loop=False)
    foam.data.materials.append(mat_foam); set_smooth(foam); objs.append(foam)

    # Natural bamboo straw
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.032, depth=1.62)
    straw = bpy.context.active_object; straw.name = "Straw_Bamboo_P"
    straw.location = Vector((0.06, 0.02, zb + 1.24))
    straw.rotation_euler = Euler((math.radians(-3), math.radians(6), 0), 'XYZ')
    straw.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True)
    straw.select_set(False); straw.data.materials.append(mat_straw); set_smooth(straw); objs.append(straw)

    # Generous golden pineapple triangle wedge perched upright on left rim (Photo 2 iconic look!)
    wedge_parts = make_pineapple_wedge_objects("RimPine", mat_pflesh, mat_prind, scale=0.98)
    for wp in wedge_parts:
        wp.rotation_euler = Euler((math.radians(88), math.radians(122), math.radians(-12)), 'XYZ')
        wp.location = Vector((-0.56, -0.04, zb + 1.52))
        wp.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True)
        wp.select_set(False)
        objs.append(wp)

    ground_objects_to_z0(objs)
    return export_glb("pineapple-glass.glb", objs)


# ---------------------------------------------------------------------------
# 13. LAYERED ELECTRIC BLUE & GOLD HIGHBALL ON LIGHT OAK COASTER (Photo 3!)
# ---------------------------------------------------------------------------
def build_blue_layered_glass():
    clear_scene()
    objs = []
    mat_oak = make_mat("Light_Oak_Coaster", (0.78, 0.64, 0.47), 0.0, 0.48)
    mat_glass = make_mat("Highball_Crystal", (0.98, 0.99, 1.0), 0.0, 0.04)
    mat_layered = make_mat("Liquid_BlueGold", (0.05, 0.58, 0.95), 0.0, 0.08, coat=0.7)
    mat_ice = make_mat("Ice_Blue", (0.88, 0.97, 1.0), 0.0, 0.10)

    # Thick cylindrical light oak coaster with recessed cup well (exact Photo 3!)
    coaster = create_lathe("Coaster_Oak", [
        (0.0, 0.0), (0.64, 0.0), (0.67, 0.015), (0.68, 0.145),
        (0.665, 0.165), (0.60, 0.165), (0.56, 0.125), (0.0, 0.122),
    ], segments=48, close_loop=False)
    coaster.data.materials.append(mat_oak); set_smooth(coaster); objs.append(coaster)

    zb = 0.124
    # Tall sleek straight highball glass
    glass = create_lathe("Glass_Highball", [
        (0.0, zb + 0.008), (0.42, zb + 0.002), (0.46, zb + 0.025),
        (0.475, zb + 0.95), (0.488, zb + 1.82), (0.480, zb + 1.855),
        (0.456, zb + 1.855), (0.448, zb + 1.82), (0.436, zb + 0.95),
        (0.422, zb + 0.22), (0.37, zb + 0.18), (0.0, zb + 0.175),
    ], segments=48, close_loop=False)
    glass.data.materials.append(mat_glass); set_smooth(glass); objs.append(glass)

    # UV-mapped vertical gradient cylinder (V=0 bottom electric blue -> V=1 top golden amber!)
    liquid = create_lathe("Liquid_BlueGold", [
        (0.0, zb + 0.185), (0.365, zb + 0.19), (0.415, zb + 0.23),
        (0.428, zb + 0.95), (0.442, zb + 1.72), (0.415, zb + 1.70), (0.0, zb + 1.695),
    ], segments=44, close_loop=False, uv_vertical=True)
    liquid.data.materials.append(mat_layered); set_smooth(liquid); objs.append(liquid)

    # 3 floating turquoise-kissed crystal ice cubes at top meniscus
    for name, loc, scl, rot in [
        ("Ice_Blue_1", (0.11, -0.04, zb + 1.66), (0.24, 0.23, 0.22), (16, 28, 18)),
        ("Ice_Blue_2", (-0.13, 0.09, zb + 1.62), (0.23, 0.22, 0.21), (-22, 18, 44)),
        ("Ice_Blue_3", (0.01, -0.11, zb + 1.32), (0.22, 0.22, 0.21), (28, -14, 30)),
    ]:
        bpy.ops.mesh.primitive_cube_add(size=1.0)
        c = bpy.context.active_object; c.name = name; c.scale = scl
        bpy.ops.object.transform_apply(scale=True)
        bv = c.modifiers.new("Bevel", 'BEVEL'); bv.width = 0.045; bv.segments = 2
        apply_all_modifiers(c)
        c.location = Vector(loc); c.rotation_euler = Euler([math.radians(a) for a in rot], 'XYZ')
        c.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True)
        c.select_set(False); c.data.materials.append(mat_ice); set_smooth(c); objs.append(c)

    ground_objects_to_z0(objs)
    return export_glb("blue-layered-glass.glb", objs)


# ---------------------------------------------------------------------------
# 14-16. FLOATING INGREDIENT ASSETS (Lime Slice, Pineapple Wedge, Ruby Berry Cluster)
# ---------------------------------------------------------------------------
def build_lime_slice():
    clear_scene()
    mat_r = make_mat("Lime_Rind_F", (0.34, 0.58, 0.10), 0.0, 0.34)
    mat_p = make_mat("Lime_Pith_F", (0.96, 0.95, 0.85), 0.0, 0.72)
    mat_u = make_mat("Lime_Pulp_F", (0.74, 0.88, 0.34), 0.0, 0.16, coat=0.65)
    objs = make_lime_wheel_objects("LimeSlice", mat_r, mat_p, mat_u, scale=1.0)
    return export_glb("lime-slice.glb", objs)


def build_pineapple_wedge():
    clear_scene()
    mat_f = make_mat("Pine_Flesh_F", (0.98, 0.78, 0.12), 0.0, 0.22, coat=0.5)
    mat_r = make_mat("Pine_Rind_F", (0.58, 0.35, 0.08), 0.0, 0.65)
    objs = make_pineapple_wedge_objects("PineWedge", mat_f, mat_r, scale=1.0)
    return export_glb("pineapple-wedge.glb", objs)


def build_berry_cluster():
    clear_scene()
    mat_b = make_mat("Ruby_Berry", (0.72, 0.04, 0.18), 0.0, 0.20, coat=0.75)
    mat_calyx = make_mat("Berry_Leaf", (0.14, 0.38, 0.16), 0.0, 0.45)
    objs = []
    # Sculpted glossy raspberry drupelet cone (14 plump shiny spheres clustered organically)
    rings = [
        (0.22, -0.14, 6),
        (0.18, 0.04, 5),
        (0.10, 0.20, 3),
    ]
    idx = 0
    for r, z, n in rings:
        for i in range(n):
            a = (2.0 * math.pi * i) / n + z * 2.0
            bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.115)
            d = bpy.context.active_object; d.name = f"Drupe_{idx}"; idx += 1
            d.location = Vector((r * math.cos(a), r * math.sin(a), z))
            d.select_set(True); bpy.ops.object.transform_apply(location=True)
            d.select_set(False); d.data.materials.append(mat_b); set_smooth(d); objs.append(d)
    # Tiny green top calyx
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.16, radius2=0.02, depth=0.10)
    cal = bpy.context.active_object; cal.name = "Berry_Calyx"
    cal.location = Vector((0, 0, -0.24)); cal.rotation_euler = Euler((math.radians(180), 0, 0), 'XYZ')
    cal.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True)
    cal.select_set(False); cal.data.materials.append(mat_calyx); set_smooth(cal); objs.append(cal)
    return export_glb("berry-cluster.glb", objs)


if __name__ == "__main__":
    report = [
        build_goblet_ruby(),
        build_pineapple_glass(),
        build_blue_layered_glass(),
        build_lime_slice(),
        build_pineapple_wedge(),
        build_berry_cluster(),
    ]
    print("BLENDER_NEW_DRINKS_REPORT:", json.dumps({
        "total_kb": round(sum(r["kb"] for r in report), 1),
        "total_polys": sum(r["polygons"] for r in report),
        "assets": report,
    }, indent=2))

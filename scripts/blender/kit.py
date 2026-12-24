"""Shared helpers for the lab props: materials, simple solids, studio light, render and GLB export.
Objects are built facing -Y (x to the right, z up) and centred on the origin."""
import bpy, bmesh, math, os
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'props')
OUT3 = os.path.join(OUT, '3d')
TEX = os.path.join(OUT, 'tex')
for d in (OUT, OUT3, TEX):
    os.makedirs(d, exist_ok=True)


def rgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (1,)


def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def node(nt, kind):
    return next(n for n in nt.nodes if n.type == kind)


def mat(base, rough=0.45, metal=0.0, glass=0.0, emit=0.0, coat=0.0, dark=None, scale=6.0, stretch=(1, 1, 1), bump=0.0, sss=0.0, ior=1.45, detail=8.0, kind='noise', contrast=(0.35, 0.65)):
    """A principled material; `dark` mixes in a second colour through noise ('noise'), growth rings ('wood') or cells ('cells')."""
    m = bpy.data.materials.new('m')
    m.use_nodes = True
    nt = m.node_tree
    b = node(nt, 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = rgb(base)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Transmission Weight'].default_value = glass
    b.inputs['IOR'].default_value = ior
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Subsurface Weight'].default_value = sss
    b.inputs['Subsurface Radius'].default_value = (0.2, 0.08, 0.05)
    if emit:
        b.inputs['Emission Color'].default_value = rgb(base)
        b.inputs['Emission Strength'].default_value = emit
    if dark or bump:
        co = nt.nodes.new('ShaderNodeTexCoord')
        mp = nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = stretch
        nt.links.new(co.outputs['Object'], mp.inputs['Vector'])
        if kind == 'wood':
            tx = nt.nodes.new('ShaderNodeTexWave')
            tx.inputs['Scale'].default_value = scale
            tx.inputs['Distortion'].default_value = 5
            tx.inputs['Detail'].default_value = 4
            tx.inputs['Detail Scale'].default_value = 1.6
            fac = tx.outputs['Fac'] if 'Fac' in tx.outputs else tx.outputs[1]
        elif kind == 'cells':
            tx = nt.nodes.new('ShaderNodeTexVoronoi')
            tx.inputs['Scale'].default_value = scale
            fac = tx.outputs['Distance']
        else:
            tx = nt.nodes.new('ShaderNodeTexNoise')
            tx.inputs['Scale'].default_value = scale
            tx.inputs['Detail'].default_value = detail
            fac = next(o for o in tx.outputs if o.type == 'VALUE')
        nt.links.new(mp.outputs['Vector'], tx.inputs['Vector'])
        if dark:
            r = nt.nodes.new('ShaderNodeValToRGB')
            r.color_ramp.elements[0].position = contrast[0]
            r.color_ramp.elements[1].position = contrast[1]
            r.color_ramp.elements[0].color = rgb(dark)
            r.color_ramp.elements[1].color = rgb(base)
            nt.links.new(fac, r.inputs['Fac'])
            nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
            m['bake'] = 1
        if bump:
            bp = nt.nodes.new('ShaderNodeBump')
            bp.inputs['Strength'].default_value = bump
            bp.inputs['Distance'].default_value = 0.03
            nt.links.new(fac, bp.inputs['Height'])
            nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def image_mat(path, rough=0.8, emit=0.0):
    m = bpy.data.materials.new('img')
    m.use_nodes = True
    nt = m.node_tree
    b = node(nt, 'BSDF_PRINCIPLED')
    t = nt.nodes.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(path)
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    if emit:
        nt.links.new(t.outputs['Color'], b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = emit
    return m


def finish(o, m, bevel=0.0, smooth=True, seg=3):
    if m:
        o.data.materials.clear()
        o.data.materials.append(m)
    if bevel:
        md = o.modifiers.new('b', 'BEVEL')
        md.width = bevel
        md.segments = seg
        md.limit_method = 'ANGLE'
    if smooth and o.type == 'MESH':
        for p in o.data.polygons:
            p.use_smooth = True
        md = o.modifiers.new('n', 'WEIGHTED_NORMAL')
        md.keep_sharp = True
        # keep flat faces flat: split at sharp edges
        bm = bmesh.new()
        bm.from_mesh(o.data)
        for e in bm.edges:
            if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(38):
                e.smooth = False
        bm.to_mesh(o.data)
        bm.free()
    return o


def box(x, y, z, sx, sy, sz, m, bevel=0.02, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z), rotation=rot)
    o = bpy.context.object
    o.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, m, bevel)


def cyl(x, y, z, r, d, m, axis='z', bevel=0.0, r2=None, verts=64, rot=None):
    a = {'z': (0, 0, 0), 'x': (0, math.pi / 2, 0), 'y': (math.pi / 2, 0, 0)}[axis] if rot is None else rot
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r if r2 is None else r2, depth=d, location=(x, y, z), rotation=a)
    return finish(bpy.context.object, m, bevel)


def rod(p, q, r, m, verts=24):
    p, q = Vector(p), Vector(q)
    d = q - p
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d.length, location=(p + q) / 2)
    o = bpy.context.object
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = d.to_track_quat('Z', 'Y')
    return finish(o, m)


def ball(x, y, z, r, m, s=(1, 1, 1), seg=64, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=(x, y, z), rotation=rot)
    o = bpy.context.object
    o.scale = s
    for p in o.data.polygons:
        p.use_smooth = True
    o.data.materials.append(m)
    return o


def torus(x, y, z, R, r, m, axis='y', arc=None):
    a = {'z': (0, 0, 0), 'x': (0, math.pi / 2, 0), 'y': (math.pi / 2, 0, 0)}[axis]
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=96, minor_segments=20, location=(x, y, z), rotation=a)
    o = bpy.context.object
    for p in o.data.polygons:
        p.use_smooth = True
    o.data.materials.append(m)
    return o


def lathe(profile, m, x=0, y=0, z=0, steps=96, axis='z', smooth=True):
    """Revolves [(radius, height), ...] round the vertical axis."""
    me = bpy.data.meshes.new('lathe')
    vs, fs = [], []
    n = len(profile)
    for i in range(steps):
        a = i / steps * math.tau
        vs += [(r * math.cos(a), r * math.sin(a), h) for r, h in profile]
    for i in range(steps):
        j = (i + 1) % steps
        fs += [(i * n + k, j * n + k, j * n + k + 1, i * n + k + 1) for k in range(n - 1)]
    me.from_pydata(vs, [], fs)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('lathe', me)
    bpy.context.collection.objects.link(o)
    o.location = (x, y, z)
    if axis == 'x':
        o.rotation_euler = (0, math.pi / 2, 0)
    return finish(o, m, smooth=smooth)


def shell(outer, t, m, **k):
    """A thin-walled vessel: the outer profile from the bottom centre to the rim, wall thickness t."""
    inner = [(max(0, r - t), h + (t if r - t <= 0 or i < 2 else 0)) for i, (r, h) in enumerate(outer)]
    return lathe(outer + inner[::-1], m, **k)


def prism(pts, d, m, y=0, bevel=0.0):
    """Extrudes an outline given in the x-z plane to depth d."""
    me = bpy.data.meshes.new('prism')
    bm = bmesh.new()
    vs = [bm.verts.new((px, y - d / 2, pz)) for px, pz in pts]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, d, 0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('prism', me)
    bpy.context.collection.objects.link(o)
    return finish(o, m, bevel)


def tube(points, r, m, cyclic=False):
    c = bpy.data.curves.new('tube', 'CURVE')
    c.dimensions = '3D'
    c.bevel_depth = r
    c.bevel_resolution = 6
    c.use_fill_caps = True
    s = c.splines.new('POLY')
    s.points.add(len(points) - 1)
    for p, q in zip(s.points, points):
        p.co = (*q, 1)
    s.use_cyclic_u = cyclic
    o = bpy.data.objects.new('tube', c)
    bpy.context.collection.objects.link(o)
    c.materials.append(m)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.ops.object.convert(target='MESH')
    o = bpy.context.object
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def blob(objs, m, voxel=0.03, smooth=8):
    """Melts several solids into one soft body."""
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.join()
    o = bpy.context.object
    r = o.modifiers.new('r', 'REMESH')
    r.mode = 'VOXEL'
    r.voxel_size = voxel
    r.use_smooth_shade = True
    s = o.modifiers.new('s', 'SMOOTH')
    s.iterations = smooth
    bpy.ops.object.convert(target='MESH')
    o = bpy.context.object
    o.data.materials.clear()
    o.data.materials.append(m)
    for p in o.data.polygons:
        p.use_smooth = True
        p.material_index = 0
    return o


def light(kind, loc, energy, size, color=(1, 1, 1)):
    d = bpy.data.lights.new('l', 'AREA')
    d.energy = energy
    d.size = size
    d.color = color
    o = bpy.data.objects.new('l', d)
    o.location = loc
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = (-Vector(loc)).to_track_quat('-Z', 'Y')
    bpy.context.collection.objects.link(o)


def render(name, w, h, px, elev=0.0, space=False, samples=72):
    """Renders the frame w x h (units) round the origin, seen from the front, to public/props/<name>.webp."""
    sc = bpy.context.scene
    s = max(w, h) / 2
    e = 95 * s * s
    if space:
        light('k', (-5 * s, -5 * s, 2.5 * s), e * 9, 1.5 * s, (1, 0.97, 0.92))
    else:
        light('k', (-3 * s, -4 * s, 5 * s), e * 4.2, 3 * s, (1, 0.96, 0.9))
        light('f', (4.5 * s, -4 * s, 1.0 * s), e * 1.5, 5 * s, (0.85, 0.92, 1))
        light('r', (3 * s, 5 * s, 4 * s), e * 4.5, 3 * s, (0.75, 0.85, 1))
    wd = bpy.data.worlds.new('w')
    sc.world = wd
    wd.use_nodes = True
    bg = node(wd.node_tree, 'BACKGROUND')
    bg.inputs['Color'].default_value = (0.02, 0.03, 0.05, 1) if space else (0.55, 0.62, 0.75, 1)
    bg.inputs['Strength'].default_value = 0.25 if space else 0.45
    cam = bpy.data.cameras.new('c')
    cam.type = 'ORTHO'
    cam.ortho_scale = max(w, h)
    o = bpy.data.objects.new('c', cam)
    bpy.context.collection.objects.link(o)
    D = 20 * s
    o.location = (0, -D * math.cos(elev), D * math.sin(elev))
    o.rotation_euler = (math.pi / 2 - elev, 0, 0)
    cam.clip_end = 100 * s
    sc.camera = o
    sc.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences
    try:
        p.compute_device_type = 'OPTIX'
        p.get_devices()
        for d in p.devices:
            d.use = d.type == 'OPTIX'
        sc.cycles.device = 'GPU'
    except Exception:
        sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 10
    sc.cycles.transparent_max_bounces = 16
    sc.render.film_transparent = True
    sc.cycles.film_transparent_glass = True
    sc.view_settings.view_transform = 'Standard'
    k = px / max(w, h)
    sc.render.resolution_x = max(8, round(w * k))
    sc.render.resolution_y = max(8, round(h * k))
    sc.render.resolution_percentage = 100
    im = sc.render.image_settings
    im.file_format = 'WEBP'
    im.color_mode = 'RGBA'
    im.quality = 86
    sc.render.filepath = os.path.join(OUT, name + '.webp')
    bpy.ops.render.render(write_still=True)


def export(name, bake=512):
    """Writes every mesh in the scene to public/props/3d/<name>.glb; patterned materials are baked to small textures."""
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = 4
    meshes = [o for o in sc.objects if o.type == 'MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in meshes:
        o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.convert(target='MESH')
    # one object per material keeps the file and the draw calls small
    groups = {}
    for o in [o for o in sc.objects if o.type == 'MESH']:
        groups.setdefault(o.data.materials[0], []).append(o)
    for m, objs in groups.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        if len(objs) > 1:
            bpy.ops.object.join()
        o = bpy.context.object
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        if not m.get('bake'):
            continue
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.uv.smart_project(island_margin=0.02)
        bpy.ops.object.mode_set(mode='OBJECT')
        img = bpy.data.images.new(name + '_c', bake, bake)
        nt = m.node_tree
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = img
        nt.nodes.active = t
        b = node(nt, 'BSDF_PRINCIPLED')
        metal = b.inputs['Metallic'].default_value
        b.inputs['Metallic'].default_value = 0
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, margin=4)
        b.inputs['Metallic'].default_value = metal
        nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
        for l in list(b.inputs['Normal'].links):
            nt.links.remove(l)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT3, name + '.glb'), export_format='GLB', export_image_format='WEBP', export_yup=True, export_apply=True)

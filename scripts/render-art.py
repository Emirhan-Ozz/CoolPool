import math
import os
import sys

import bpy
import numpy as np

OUTPUT_DIR = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets"))
ACCENT = (0xFF / 255, 0x2B / 255, 0xD6 / 255)
APP_BACKGROUND = (0x0A / 255, 0x0A / 255, 0x14 / 255)
BALL_R = 0.47
BALL_Z = -0.1
TRI_R = 1.15
TRI_CORNER = 0.24
TRI_Y = 0.35
TRI_Z = 0.08
SAMPLES = 192
THEMES = {
    "neon": {"accent": "#ff2bd6", "top": "#1c0b30", "bottom": "#04040a", "neon": 9.0},
    "classic": {"accent": "#d9a441", "top": "#16301f", "bottom": "#07100b", "neon": 5.0},
    "aqua": {"accent": "#29b6f6", "top": "#063556", "bottom": "#021a2e", "neon": 5.0},
    "ruby": {"accent": "#d65d6e", "top": "#3a1f27", "bottom": "#160d10", "neon": 5.0},
    "chill": {"accent": "#d97757", "top": "#35302b", "bottom": "#191817", "neon": 5.0},
}
BALL_COLORS = {
    1: "#f2c200",
    2: "#1f4fd1",
    3: "#d42222",
    4: "#5b2a9e",
    5: "#f07a12",
    6: "#14833f",
    7: "#7a1c1c",
}


def to_linear(channel):
    return channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4


def hex_color(value):
    return tuple(int(value[index : index + 2], 16) / 255 for index in (1, 3, 5))


def linear_hex(value, scale=1.0):
    return tuple(to_linear(channel) * scale for channel in hex_color(value))


def emission_material(name, color, strength):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes = material.node_tree.nodes
    nodes.clear()
    output = nodes.new("ShaderNodeOutputMaterial")
    emission = nodes.new("ShaderNodeEmission")
    emission.inputs["Color"].default_value = (*color, 1)
    emission.inputs["Strength"].default_value = strength
    material.node_tree.links.new(emission.outputs[0], output.inputs["Surface"])
    return material


def setup_scene(size, transparent, mono, height=None):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 16 if mono else SAMPLES
    scene.cycles.use_denoising = True
    scene.render.resolution_x = size
    scene.render.resolution_y = height or size
    scene.render.film_transparent = transparent
    scene.view_settings.view_transform = "Standard" if mono else "AgX"
    if not mono:
        scene.view_settings.look = "AgX - Medium High Contrast"
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    world = bpy.data.worlds.new("World")
    world.use_nodes = True
    background = world.node_tree.nodes["Background"]
    background.inputs[0].default_value = (0.004, 0.002, 0.008, 1)
    scene.world = world
    return scene


def add_backdrop():
    material = bpy.data.materials.new("Backdrop")
    material.use_nodes = True
    tree = material.node_tree
    tree.nodes.clear()
    output = tree.nodes.new("ShaderNodeOutputMaterial")
    emission = tree.nodes.new("ShaderNodeEmission")
    coords = tree.nodes.new("ShaderNodeTexCoord")
    mapping = tree.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (0.45, 0.45, 0.45)
    gradient = tree.nodes.new("ShaderNodeTexGradient")
    gradient.gradient_type = "SPHERICAL"
    ramp = tree.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.002, 0.001, 0.004, 1)
    ramp.color_ramp.elements[1].color = (0.02, 0.004, 0.035, 1)
    tree.links.new(coords.outputs["Object"], mapping.inputs["Vector"])
    tree.links.new(mapping.outputs["Vector"], gradient.inputs["Vector"])
    tree.links.new(gradient.outputs["Fac"], ramp.inputs["Fac"])
    tree.links.new(ramp.outputs["Color"], emission.inputs["Color"])
    tree.links.new(emission.outputs[0], output.inputs["Surface"])
    bpy.ops.mesh.primitive_plane_add(size=8, location=(0, 1.5, 0), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(material)


def disc_mask(tree):
    coords = tree.nodes.new("ShaderNodeTexCoord")
    normalize = tree.nodes.new("ShaderNodeVectorMath")
    normalize.operation = "NORMALIZE"
    separate = tree.nodes.new("ShaderNodeSeparateXYZ")
    compare = tree.nodes.new("ShaderNodeMath")
    compare.operation = "LESS_THAN"
    compare.inputs[1].default_value = -0.86
    tree.links.new(coords.outputs["Object"], normalize.inputs[0])
    tree.links.new(normalize.outputs["Vector"], separate.inputs[0])
    tree.links.new(separate.outputs["Y"], compare.inputs[0])
    return compare.outputs[0]


def ball_material(mono):
    material = bpy.data.materials.new("Ball")
    material.use_nodes = True
    tree = material.node_tree
    if mono:
        tree.nodes.clear()
        output = tree.nodes.new("ShaderNodeOutputMaterial")
        mask = disc_mask(tree)
        emission = tree.nodes.new("ShaderNodeEmission")
        emission.inputs["Color"].default_value = (1, 1, 1, 1)
        holdout = tree.nodes.new("ShaderNodeHoldout")
        mix = tree.nodes.new("ShaderNodeMixShader")
        tree.links.new(mask, mix.inputs["Fac"])
        tree.links.new(emission.outputs[0], mix.inputs[1])
        tree.links.new(holdout.outputs[0], mix.inputs[2])
        tree.links.new(mix.outputs[0], output.inputs["Surface"])
        return material
    mask = disc_mask(tree)
    bsdf = tree.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 0.12
    bsdf.inputs["Coat Weight"].default_value = 1.0
    bsdf.inputs["Coat Roughness"].default_value = 0.03
    mix = tree.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs["A"].default_value = (0.006, 0.006, 0.008, 1)
    mix.inputs["B"].default_value = (0.9, 0.88, 0.82, 1)
    tree.links.new(mask, mix.inputs["Factor"])
    tree.links.new(mix.outputs["Result"], bsdf.inputs["Base Color"])
    return material


def add_ball(mono, z=BALL_Z):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=BALL_R, location=(0, 0, z))
    ball = bpy.context.object
    bpy.ops.object.shade_smooth()
    ball.rotation_euler = (math.radians(-8), 0, math.radians(10))
    ball.data.materials.append(ball_material(mono))

    bpy.ops.object.text_add()
    digit = bpy.context.object
    digit.data.body = "8"
    digit.data.align_x = "CENTER"
    digit.data.align_y = "CENTER"
    digit.data.size = 0.34
    digit.data.offset = 0.014
    digit.data.extrude = 0.004
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.quads_convert_to_tris()
    bpy.ops.mesh.subdivide(number_cuts=4)
    bpy.ops.object.mode_set(mode="OBJECT")
    wrap = digit.modifiers.new("Wrap", "SHRINKWRAP")
    wrap.wrap_method = "NEAREST_SURFACEPOINT"
    wrap.target = ball
    wrap.offset = 0.0015
    digit.parent = ball
    digit.location = (0, -BALL_R - 0.02, 0)
    digit.rotation_euler = (math.pi / 2, 0, 0)
    if mono:
        digit.data.materials.append(emission_material("Digit", (1, 1, 1), 1))
        return
    material = bpy.data.materials.new("Digit")
    material.use_nodes = True
    bsdf = material.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.008, 0.008, 0.01, 1)
    bsdf.inputs["Roughness"].default_value = 0.2
    bsdf.inputs["Coat Weight"].default_value = 1.0
    digit.data.materials.append(material)


def rack_points():
    points = []
    for index in range(3):
        angle = math.radians(90 + 120 * index)
        corner_x = (TRI_R - 2 * TRI_CORNER) * math.cos(angle)
        corner_y = (TRI_R - 2 * TRI_CORNER) * math.sin(angle)
        for step in range(13):
            arc = angle - math.radians(60) + math.radians(120) * step / 12
            points.append((corner_x + TRI_CORNER * math.cos(arc), corner_y + TRI_CORNER * math.sin(arc)))
    return points


def add_rack(mono, lift, accent=ACCENT, strength=9):
    curve = bpy.data.curves.new("Rack", "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = 0.045
    curve.bevel_resolution = 8
    spline = curve.splines.new("POLY")
    points = rack_points()
    spline.points.add(len(points) - 1)
    for point, (x, z) in zip(spline.points, points):
        point.co = (x, TRI_Y, z + TRI_Z + lift, 1)
    spline.use_cyclic_u = True
    rack = bpy.data.objects.new("Rack", curve)
    bpy.context.scene.collection.objects.link(rack)
    color = (1, 1, 1) if mono else tuple(to_linear(channel) for channel in accent)
    curve.materials.append(emission_material("Neon", color, 1 if mono else strength))


def add_lights(accent=ACCENT):
    bpy.ops.object.light_add(type="AREA", location=(-1.6, -2.4, 2.2), rotation=(math.radians(50), 0, math.radians(-35)))
    key = bpy.context.object.data
    key.energy = 320
    key.size = 1.4
    key.shape = "DISK"
    bpy.ops.object.light_add(type="AREA", location=(1.8, -1.2, -1.4), rotation=(math.radians(120), 0, math.radians(55)))
    rim = bpy.context.object.data
    rim.energy = 10
    rim.color = accent
    rim.size = 1.0
    rim.shape = "DISK"


def add_floor():
    material = bpy.data.materials.new("Floor")
    material.use_nodes = True
    bsdf = material.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.004, 0.002, 0.007, 1)
    bsdf.inputs["Roughness"].default_value = 0.18
    bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, BALL_Z - BALL_R))
    bpy.context.object.data.materials.append(material)


def add_perspective_camera(lens):
    bpy.ops.object.camera_add(location=(0, -7.5, 1.9))
    camera = bpy.context.object
    camera.data.lens = lens
    target = bpy.data.objects.new("Target", None)
    target.location = (0, 0, -0.05)
    bpy.context.scene.collection.objects.link(target)
    track = camera.constraints.new("TRACK_TO")
    track.target = target
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"
    bpy.context.scene.camera = camera


def add_front_camera(scale):
    bpy.ops.object.camera_add(location=(0, -10, 0), rotation=(math.pi / 2, 0, 0))
    camera = bpy.context.object
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = scale
    bpy.context.scene.camera = camera


def add_bloom(scene, strength=0.55, size=0.65):
    tree = bpy.data.node_groups.new("Bloom", "CompositorNodeTree")
    tree.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    layers = tree.nodes.new("CompositorNodeRLayers")
    glare = tree.nodes.new("CompositorNodeGlare")
    glare.inputs["Type"].default_value = "Bloom"
    glare.inputs["Threshold"].default_value = 1.4
    glare.inputs["Strength"].default_value = strength
    glare.inputs["Size"].default_value = size
    output = tree.nodes.new("NodeGroupOutput")
    tree.links.new(layers.outputs["Image"], glare.inputs["Image"])
    tree.links.new(glare.outputs["Image"], output.inputs[0])
    scene.compositing_node_group = tree


def render_to(scene, path):
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


def edit_pixels(path, change):
    image = bpy.data.images.load(path, check_existing=False)
    width, height = image.size
    pixels = np.empty(width * height * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    pixels = change(pixels.reshape(height, width, 4), width, height).ravel()
    image.pixels.foreach_set(pixels)
    image.filepath_raw = path
    image.file_format = "PNG"
    image.save()
    bpy.data.images.remove(image)


def fade_edges(start, end):
    def change(pixels, width, height):
        ys, xs = np.mgrid[0:height, 0:width]
        dx = (xs + 0.5) / width * 2 - 1
        dy = (ys + 0.5) / height * 2 - 1
        t = np.clip((np.hypot(dx, dy) - start) / (end - start), 0, 1)
        amount = (t * t * (3 - 2 * t))[..., None]
        pixels[..., :3] = pixels[..., :3] * (1 - amount) + np.array(APP_BACKGROUND) * amount
        return pixels

    return change


def whiten(pixels, width, height):
    pixels[..., :3] = 1
    return pixels


def render_glossy(name, size, lens, fade):
    scene = setup_scene(size, transparent=False, mono=False)
    add_backdrop()
    add_ball(mono=False)
    add_rack(mono=False, lift=-0.03)
    add_lights()
    add_floor()
    add_perspective_camera(lens)
    add_bloom(scene)
    path = os.path.join(OUTPUT_DIR, name)
    render_to(scene, path)
    edit_pixels(path, fade)
    return path


def render_monochrome(name, size, scale):
    scene = setup_scene(size, transparent=True, mono=True)
    add_ball(mono=True)
    add_rack(mono=True, lift=0)
    add_front_camera(scale)
    path = os.path.join(OUTPUT_DIR, name)
    render_to(scene, path)
    edit_pixels(path, whiten)


def write_favicon(source, name, size):
    image = bpy.data.images.load(source, check_existing=False)
    image.scale(size, size)
    image.filepath_raw = os.path.join(OUTPUT_DIR, name)
    image.file_format = "PNG"
    image.save()


def write_transparent(name, size):
    image = bpy.data.images.new(name, size, size, alpha=True)
    image.pixels.foreach_set(np.zeros(size * size * 4, dtype=np.float32))
    image.filepath_raw = os.path.join(OUTPUT_DIR, name)
    image.file_format = "PNG"
    image.save()


def pool_ball_material(number):
    material = bpy.data.materials.new(f"Ball{number}")
    material.use_nodes = True
    tree = material.node_tree
    bsdf = tree.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 0.1
    bsdf.inputs["Coat Weight"].default_value = 1.0
    bsdf.inputs["Coat Roughness"].default_value = 0.03
    color = (*linear_hex(BALL_COLORS[number if number < 8 else number - 8]), 1)
    if number < 9:
        bsdf.inputs["Base Color"].default_value = color
        return material
    coords = tree.nodes.new("ShaderNodeTexCoord")
    normalize = tree.nodes.new("ShaderNodeVectorMath")
    normalize.operation = "NORMALIZE"
    separate = tree.nodes.new("ShaderNodeSeparateXYZ")
    absolute = tree.nodes.new("ShaderNodeMath")
    absolute.operation = "ABSOLUTE"
    band = tree.nodes.new("ShaderNodeMath")
    band.operation = "LESS_THAN"
    band.inputs[1].default_value = 0.5
    mix = tree.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs["A"].default_value = (0.9, 0.88, 0.82, 1)
    mix.inputs["B"].default_value = color
    tree.links.new(coords.outputs["Object"], normalize.inputs[0])
    tree.links.new(normalize.outputs["Vector"], separate.inputs[0])
    tree.links.new(separate.outputs["Z"], absolute.inputs[0])
    tree.links.new(absolute.outputs[0], band.inputs[0])
    tree.links.new(band.outputs[0], mix.inputs["Factor"])
    tree.links.new(mix.outputs["Result"], bsdf.inputs["Base Color"])
    return material


def add_pool_ball(number, x, y, radius, tilt):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=radius, location=(x, y, radius))
    ball = bpy.context.object
    bpy.ops.object.shade_smooth()
    ball.rotation_euler = tuple(math.radians(angle) for angle in tilt)
    ball.data.materials.append(pool_ball_material(number))


def add_glossy_floor(color, roughness):
    material = bpy.data.materials.new("Floor")
    material.use_nodes = True
    bsdf = material.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = roughness
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, 0))
    bpy.context.object.data.materials.append(material)


def add_tube(start, end, radius, color, strength):
    curve = bpy.data.curves.new("Tube", "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = radius
    curve.bevel_resolution = 6
    spline = curve.splines.new("POLY")
    spline.points.add(1)
    spline.points[0].co = (*start, 1)
    spline.points[1].co = (*end, 1)
    tube = bpy.data.objects.new("Tube", curve)
    bpy.context.scene.collection.objects.link(tube)
    curve.materials.append(emission_material("Tube", color, strength))


def add_wall(color):
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 14, 0), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(emission_material("Wall", color, 1))


def menu_background(name, theme, width, height):
    accent = linear_hex(theme["accent"])
    scene = setup_scene(width, transparent=False, mono=False, height=height)
    scene.world.node_tree.nodes["Background"].inputs[0].default_value = (*linear_hex(theme["bottom"]), 1)
    add_wall(linear_hex(theme["top"], 0.55))
    add_glossy_floor(linear_hex(theme["bottom"], 0.6), 0.2)
    add_tube((-30, 12, 0.75), (30, 12, 0.75), 0.05, accent, theme["neon"])
    layout = [
        (1, -4.6, 0.4, (20, 40, 10)),
        (11, -3.2, 2.2, (60, 10, 30)),
        (5, -5.6, 3.6, (10, 70, 0)),
        (14, -2.3, 4.8, (80, 20, 40)),
        (3, 4.2, 0.2, (30, 20, 60)),
        (12, 5.3, 2.0, (70, 0, 20)),
        (6, 3.0, 3.4, (20, 50, 10)),
        (10, 6.2, 4.4, (60, 30, 80)),
    ]
    for number, x, y, tilt in layout:
        add_pool_ball(number, x, y, 0.32, tilt)
    bpy.ops.object.light_add(type="AREA", location=(0, -16, 9), rotation=(math.radians(55), 0, 0))
    top = bpy.context.object.data
    top.energy = 3000
    top.size = 5
    top.shape = "DISK"
    bpy.ops.object.light_add(type="AREA", location=(0, 9, 1.5), rotation=(math.radians(-90), 0, 0))
    bpy.context.object.visible_camera = False
    bpy.context.object.visible_glossy = False
    back = bpy.context.object.data
    back.energy = 400
    back.size = 10
    back.color = hex_color(theme["accent"])
    bpy.ops.object.camera_add(location=(0, -9, 1.4))
    camera = bpy.context.object
    camera.data.lens = 30
    camera.data.dof.use_dof = True
    camera.data.dof.focus_distance = 10.5
    camera.data.dof.aperture_fstop = 2.0
    target = bpy.data.objects.new("Target", None)
    target.location = (0, 6, 0.9)
    scene.collection.objects.link(target)
    track = camera.constraints.new("TRACK_TO")
    track.target = target
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"
    scene.camera = camera
    add_bloom(scene, 0.6, 0.75)
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 88
    path = os.path.join(OUTPUT_DIR, "menu", name)
    render_to(scene, path)


def menu_logo(name, theme, size):
    accent = hex_color(theme["accent"])
    passes = []
    for transparent in (True, False):
        scene = setup_scene(size, transparent=transparent, mono=False)
        scene.world.node_tree.nodes["Background"].inputs[0].default_value = (0, 0, 0, 1)
        scene.world.node_tree.nodes["Background"].inputs[1].default_value = 0
        if transparent:
            scene.cycles.samples = 8
        add_ball(mono=False, z=TRI_Z)
        add_rack(mono=False, lift=0, accent=accent, strength=theme["neon"])
        add_lights(accent)
        add_front_camera(2.8)
        if not transparent:
            add_bloom(scene, 0.4, 0.45)
        path = os.path.join(OUTPUT_DIR, "menu", f"{'mask' if transparent else 'glow'}-{name}")
        render_to(scene, path)
        passes.append(path)
    mask = bpy.data.images.load(passes[0], check_existing=False)
    alpha = np.empty(size * size * 4, dtype=np.float32)
    mask.pixels.foreach_get(alpha)
    alpha = alpha.reshape(size, size, 4)[..., 3]

    def unblend(pixels, width, height):
        ys, xs = np.mgrid[0:height, 0:width]
        edge = np.hypot((xs + 0.5) / width * 2 - 1, (ys + 0.5) / height * 2 - 1)
        window = np.clip((1 - edge) / 0.35, 0, 1)
        glow = np.clip((pixels[..., :3].max(axis=2) - 0.05) / 0.95, 0, 1) * window
        coverage = np.maximum(alpha, glow)
        safe = np.where(coverage > 0, coverage, 1)[..., None]
        pixels[..., :3] = np.clip(pixels[..., :3] / safe, 0, 1)
        pixels[..., 3] = coverage
        return pixels

    final = os.path.join(OUTPUT_DIR, "menu", name)
    image = bpy.data.images.load(passes[1], check_existing=False)
    pixels = np.empty(size * size * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    pixels = unblend(pixels.reshape(size, size, 4), size, size).ravel()
    output = bpy.data.images.new(name, size, size, alpha=True)
    output.pixels.foreach_set(pixels)
    output.filepath_raw = final
    output.file_format = "PNG"
    output.save()
    for path in passes:
        os.remove(path)


def render_icons():
    icon = render_glossy("icon.png", 1024, 85, fade_edges(0.9, 1.45))
    render_glossy("splash-icon.png", 1024, 85, fade_edges(0.62, 1.0))
    render_glossy("android-icon-background.png", 1024, 68, fade_edges(0.75, 1.4))
    render_monochrome("android-icon-monochrome.png", 1024, 3.7)
    write_transparent("android-icon-foreground.png", 1024)
    write_favicon(icon, "favicon.png", 48)


def render_menu(names):
    os.makedirs(os.path.join(OUTPUT_DIR, "menu"), exist_ok=True)
    for name in names:
        menu_background(f"background-{name}.jpg", THEMES[name], 1600, 720)
        menu_logo(f"logo-{name}.png", THEMES[name], 384)


args = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
if "draft" in args:
    SAMPLES = 24
if not args or "icons" in args:
    render_icons()
if not args or "menu" in args:
    render_menu([name for name in THEMES if name in args] or list(THEMES))

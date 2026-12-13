import math
import os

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


def to_linear(channel):
    return channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4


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


def setup_scene(size, transparent, mono):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 16 if mono else SAMPLES
    scene.cycles.use_denoising = True
    scene.render.resolution_x = size
    scene.render.resolution_y = size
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


def add_ball(mono):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=BALL_R, location=(0, 0, BALL_Z))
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


def add_rack(mono, lift):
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
    color = (1, 1, 1) if mono else tuple(to_linear(channel) for channel in ACCENT)
    curve.materials.append(emission_material("Neon", color, 1 if mono else 9))


def add_lights():
    bpy.ops.object.light_add(type="AREA", location=(-1.6, -2.4, 2.2), rotation=(math.radians(50), 0, math.radians(-35)))
    key = bpy.context.object.data
    key.energy = 320
    key.size = 1.4
    key.shape = "DISK"
    bpy.ops.object.light_add(type="AREA", location=(1.8, -1.2, -1.4), rotation=(math.radians(120), 0, math.radians(55)))
    rim = bpy.context.object.data
    rim.energy = 10
    rim.color = ACCENT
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


def add_bloom(scene):
    tree = bpy.data.node_groups.new("Bloom", "CompositorNodeTree")
    tree.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    layers = tree.nodes.new("CompositorNodeRLayers")
    glare = tree.nodes.new("CompositorNodeGlare")
    glare.inputs["Type"].default_value = "Bloom"
    glare.inputs["Threshold"].default_value = 1.4
    glare.inputs["Strength"].default_value = 0.55
    glare.inputs["Size"].default_value = 0.65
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


icon = render_glossy("icon.png", 1024, 85, fade_edges(0.9, 1.45))
render_glossy("splash-icon.png", 1024, 85, fade_edges(0.62, 1.0))
render_glossy("android-icon-background.png", 1024, 68, fade_edges(0.75, 1.4))
render_monochrome("android-icon-monochrome.png", 1024, 3.7)
write_transparent("android-icon-foreground.png", 1024)
write_favicon(icon, "favicon.png", 48)

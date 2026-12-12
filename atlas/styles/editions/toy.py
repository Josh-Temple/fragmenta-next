"""Original tug model. Blender 4.3, background rendering. See README for export."""
from math import pi, sin, cos, radians
import os
from pathlib import Path
import bpy
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.render.resolution_x = int(os.getenv("WIDTH", 1600))
scene.render.resolution_y = scene.render.resolution_x * 4 // 5
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.view_settings.view_transform = 'Standard'
scene.cycles.samples = int(os.getenv('SAMPLES', 24))
scene.cycles.use_denoising = os.getenv("DENOISE") == "1"
scene.cycles.max_bounces = 3
scene.cycles.diffuse_bounces = 2
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.026
scene.world = bpy.data.worlds.new('Softbox')
scene.world.color = (.32, .35, .48)
hard = os.getenv("SQUARE") == '1'
flat = os.getenv("UNLIT") == '1'
out = Path(os.getenv("OUT", "/tmp"))
scene.render.filepath = str(out / ("clay" + ("-block" if hard else "") + ("-flat" if flat else "") + ".png"))
bpy.ops.object.camera_add(location=(-7, -17, 7.6))
cam = scene.camera = bpy.context.object
cam.data.type = 'ORTHO'
cam.data.ortho_scale = 10
cam.rotation_euler = (Vector((0, 0, 0)) - cam.location).to_track_quat('-Z','Y').to_euler()
q = cam.rotation_euler.to_quaternion()

def color(value):
    def linear(s):
        x=int(s,16)/255
        return x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4
    return tuple(linear(value[i:i+2]) for i in (0,2,4)) + (1,)

def clay(paint):
    mat = bpy.data.materials.new(paint)
    mat.use_nodes = True
    if flat:
        node = mat.node_tree.nodes.new('ShaderNodeEmission')
        node.inputs['Color'].default_value = color(paint)
        mat.node_tree.links.new(node.outputs[0], mat.node_tree.nodes['Material Output'].inputs[0])
        scene.cycles.samples=6
    else:
        shader = mat.node_tree.nodes['Principled BSDF']
        shader.inputs['Base Color'].default_value = color(paint)
        shader.inputs['Roughness'].default_value = .59
        shader.inputs['Specular IOR Level'].default_value = .27
        noise = mat.node_tree.nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value=65
        bump = mat.node_tree.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value=.18
        bump.inputs['Distance'].default_value=.012
        mat.node_tree.links.new(noise.outputs[0],bump.inputs['Height'])
        mat.node_tree.links.new(bump.outputs[0],shader.inputs['Normal'])
    return mat

ice, ivory, white, red, coral, orange, marigold, lemon, navy, blue, azure, teal, foam, ink = map(
    clay,'c9b7f5 fff4da ffffff f13b3c fe655c ff8927 ffb932 ffe864 282c74 3568df 30beee 48e5cd adfcf1 24204c'.split())

def finish(o,mat,bevel=0):
    o.data.materials.append(mat)
    if bevel:
        b=o.modifiers.new("Finger smoothing","BEVEL")
        b.width=bevel * (.07 if hard else 1)
        b.segments=2 if hard else 8
        b.harden_normals=True
        b.limit_method='ANGLE'
        o.modifiers.new("Face normals","WEIGHTED_NORMAL")
    for p in o.data.polygons:p.use_smooth=True
    return o

def box(p, dims, mat, r=.15, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(location=p,rotation=rot)
    o=bpy.context.object
    o.scale=Vector(dims)/2
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return finish(o,mat,r)

def puff(p,r,mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=28,location=p)
    o=bpy.context.object
    o.scale=(r,r,r) if isinstance(r,(float,int)) else r
    return finish(o,mat)

def cyl(p,r,h,mat,b=.09,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=56, radius=r, depth=h, location=p,rotation=rot)
    return finish(bpy.context.object,mat,b)

def cord(pts,mat,r=.04):
    path=bpy.data.curves.new('cord','CURVE')
    path.dimensions='3D'
    path.bevel_depth=r
    path.bevel_resolution=5
    line=path.splines.new('BEZIER')
    line.bezier_points.add(len(pts)-1)
    for a,v in zip(line.bezier_points,pts):
        a.co=v
        a.handle_left_type=a.handle_right_type='AUTO'
    o=bpy.data.objects.new('cord',path)
    bpy.context.collection.objects.link(o)
    path.materials.append(mat)
    for v in (pts[0],pts[-1]):puff(v,r,mat)

def light(loc,power,size,colour):
    bpy.ops.object.light_add(type='AREA',location=loc)
    lamp=bpy.context.object
    lamp.rotation_euler=(-lamp.location).to_track_quat('-Z','Y').to_euler()
    lamp.data.shape='DISK'
    lamp.data.energy=power
    lamp.data.size=size
    lamp.data.color=colour

light((-5,-4,9), 780, 5, (1,.93,.86))
light((5,1,5), 330, 4, (1,.78,.72))
light((2,-6,2), 160, 5, (.72,.86,1))

def screen(x,y,z=0):
    return q @ Vector((x,y,z))

box(screen(0,0,-3.6),(32,32,.1),ice,0,cam.rotation_euler)
# A single mould with flared sides, wider at the gunwale.
def hull(z0,z1,w0,w1,length0,length1,mat,b):
    verts=[]
    for z,w,l in ((z0,w0,length0),(z1,w1,length1)):
        for x,y in [(-1,0),(-.77,-.83),(-.50,-1),(.82,-1),(1,-.68),(1,.68),(.82,1),(-.50,1),(-.77,.83)]:
            verts.append((x*l,y*w,z))
    faces=[tuple(range(8,-1,-1)),tuple(range(9,18))]
    for i in range(9):faces.append((i,(i+1)%9,9+(i+1)%9,9+i))
    mesh=bpy.data.meshes.new('hull')
    mesh.from_pydata(verts,[],faces)
    o=bpy.data.objects.new('hull',mesh)
    bpy.context.collection.objects.link(o)
    finish(o,mat,b)

hull(-1.85,-.82,1.02,1.36,2.26,3.17,red,.31)
hull(-1.10,-.35,1.33,1.52,3.03,3.55,blue,.25)
hull(-.64,-.21,1.50,1.54,3.44,3.63,ivory,.21)
# Wheelhouse and wraparound windows.
box((-.18,0,.27),(4.40,2.31,1.36),ivory,.44)
for x in [-1.64,-.91,-.18,.55,1.28]:
    box((x,-1.08,.39),(.58,.31,.62),navy,.145)
    box((x-.13,-1.24,.49),(.11,.02,.22),blue,.01,(0,.23,0))
for y in [-.57,.57]:
    box((-2.354,y,.38),(.17,.82,.63),navy,.08)
box((-.2,0,.97),(4.8,2.63,.37),marigold,.182)
box((-.48,0,1.46),(2.8,1.97,.99),ivory,.34)
for x in [-1.20,-.47,.26]:
    box((x,-.926,1.50),(.57,.29,.49),teal,.144)
for y in [-.41,.41]:
    box((-1.845,y,1.50),(.17,.62,.48),teal,.084)
box((-.50,0,1.98),(3.14,2.22,.35),blue,.17)
# Flag, twin stack, pilot lamp and horn.
for p,r,h,m in [((.12,0,2.50),.40,.91,red),((.12,0,2.55),.415,.29,ivory),((.12,0,2.95),.49,.25,navy),((-1.39,-.13,2.72),.065,1.44,marigold)]:
    cyl(p,r,h,m,min(h*.465,.085))
puff((-1.39,-.13,3.45),.119,marigold)
box((-.975,-.13,3.08),(.725,.14,.47),red,.07)
cyl((-1.33,-.67,2.185),.246,.11,navy,.04)
puff((-1.33,-.67,2.286),(.20,.20,.22),lemon)
for y in [-.89,.89]:
    cyl((-2.72,y,-.055),.145,.43,navy)
    cyl((-2.72,y,.093),.194,.141,navy,.06)

# Lifebuoy with alternating slip covers, raised on the hull.
for i in range(8):
    pts=[(1.22+.461*cos(t),-1.557,-.47+.461*sin(t)) for t in [pi*(i+j/8)/4 for j in range(9)]]
    cord(pts,white if i%2 else coral,.14 if i%2 else .153)
for x in [-1.44,-.87,-.30,.27]:
    cyl((x,-1.46,-.813),.188,.17,ivory,.06,(pi/2,0,0))
    cyl((x,-1.53,-.813),.133,.09,ink,.04,(pi/2,0,0))
for y in [-1,1]:
    for x in [2.23,2.5,2.77]:
        cyl((x,y,-.09),.04,.48,marigold,.02)
    cord([(2.23,y,.16),(2.77,y,.16)],marigold,.051)

# A plump ribbon of water and spray.
for j,(x,y,w,d,c) in enumerate([(-.1,0,3.92,1.66,azure),(.41,-.68,3.15,1.33,teal),(-.23,-1.13,2.4,.98,foam)]):
    puff((x,y,-1.742-.057*j),(w,d,.35-.035*j),c)
for i in range(13):
    a=i*.65
    puff((-2.8+i*.45,-1.24-.36*sin(a),-1.52+.074*sin(3*a)),(.51,.37,.27+.13*cos(2*a)),foam if i%4 else white)
for x,y,r,m in [(-3.68,-.65,.25,foam),(-3.99,-.12,.103,white),(-3.13,-1.57,.20,teal),(3.49,-1.18,.32,azure),(3.97,-.76,.18,foam),(3.70,-.39,.11,white),(-2.52,-2.23,.104,white),(3.11,-1.86,.12,white)]:
    puff(screen(x,y,2.1),r,m)
# Sky ornaments.
for x,y,s,z in [(-3.45,2.01,.90,-1.2),(3.38,1.46,.91,-1.5)]:
    for dx,dy,r in [(-.63,0,.40),(-.24,.27,.53),(.25,.15,.43),(.61,-.035,.35)]:
        puff(screen(x+dx*s,y+dy*s,z),(r*s,.42*s,r*s),white)
    box(screen(x,y-.13,z),(1.71*s,.56*s,.52*s),white,.25*s,cam.rotation_euler)
puff(screen(2.91,2.47,-2.1),.84,marigold)
for x,y,r in [(1.08,2.67,.28),(1.6,3.05,.18),(1.31,3.48,.104)]:
    puff(screen(x,y,-.54),r,white)
for x,y,a in [(-3.54,.67,-.25),(4.07,2.45,.35),(-2.47,3.04,-.25)]:
    for angle in [a,a+pi/2]:
        d=Vector((cos(angle),sin(angle)))*.19
        cord([screen(x-d.x,y-d.y),screen(x+d.x,y+d.y)],lemon,.066)
bpy.ops.render.render(write_still=True)

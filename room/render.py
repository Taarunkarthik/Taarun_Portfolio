"""uv run --python 3.11 --with bpy==4.5.3 --with DracoPy python room/render.py"""
import bpy as b, numpy as np, DracoPy, os
from pathlib import Path
root=Path(__file__).resolve().parents[1]
os.chdir(root)
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=1
s.cycles.use_denoising=False
s.view_settings.view_transform='Standard'
s.render.resolution_x=1672
s.render.resolution_y=941
s.render.resolution_percentage=100
s.render.image_settings.file_format='WEBP'
s.render.image_settings.quality=91
b.ops.object.camera_add()
cam=s.camera=b.context.object
cam.data.lens=36
cam.data.sensor_width=36
# Perspective relief. Distance from camera is in units of image width.
def depth(x,y):
    z=min(1.14,1.14-max(0,y-650)*.00165)
    for l,t,r,d,v in [(490,230,1170,627,1),(390,485,490,657,.97),(1176,485,1274,657,.97),(1320,310,1640,693,.94),(0,240,311,740,.9),(195,604,346,696,.91),(461,695,552,790,.8),(590,749,1096,846,.75),(1153,760,1276,841,.75),(84,744,338,856,.74),(1460,740,1565,790,.79)]:
        w=max(0,min(1,(min(x-l,r-x,y-t,d-y)+15)/25))
        z=min(z,1.14-(1.14-v)*w)
    return z
verts=[];faces=[];uv=[]
n,m=240,136
for j in range(m+1):
    for i in range(n+1):
        u,v=i/n,j/m
        z=depth(u*1672,v*941)
        verts.append(((u-.5)*z,(.5-v)*941/1672*z,-z))
        uv.append((u,1-v))
        k=len(verts)-1
        if i*j:faces.extend([(k-n-2,k-1,k),(k-n-2,k,k-n-1)])
Path('room/desk.drc').write_bytes(DracoPy.encode(np.array(verts),np.array(faces,dtype=np.uint32),quantization_bits=16))
me=b.data.meshes.new('Desk')
me.from_pydata(verts,[],faces)
ob=b.data.objects.new('Studio',me);s.collection.objects.link(ob)
layer=me.uv_layers.new()
for loop in me.loops:layer.data[loop.index].uv=uv[loop.vertex_index]
mat=b.data.materials.new('Projected studio');mat.use_nodes=True
nodes=mat.node_tree.nodes
tex=nodes.new('ShaderNodeTexImage');tex.image=b.data.images.load(str(root/'studio.webp'));tex.extension='EXTEND'
emit=nodes.new('ShaderNodeEmission')
link=mat.node_tree.links.new
link(tex.outputs[0],emit.inputs[0]);link(emit.outputs[0],nodes.get('Material Output').inputs[0])
me.materials.append(mat)
Path('room/path').mkdir(exist_ok=True)
for i in [0,47,*range(1,47)]:
    t=i/47;t=t*t*(3-2*t)
    cam.location=(-5*t/1672,30.5*t/1672,-.58*t)
    s.render.filepath=str(root/f'room/path/{i}.webp')
    b.ops.render.render(write_still=True)


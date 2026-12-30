import bpy, sys, time
t=time.time()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='/root/bl/glb/c172s.glb')
obs=[o for o in bpy.data.objects]
print(len(obs), 'objects', sum(len(o.data.polygons) for o in obs if o.type=='MESH'), 'faces', round(time.time()-t,1),'s')
def tree(o,d=0):
    if d<4: print('  '*d+o.name, o.type, [round(x,2) for x in o.location], [round(x,2) for x in o.dimensions], [m.name for m in (o.data.materials if o.type=='MESH' else [])][:4])
    for c in o.children: tree(c,d+1)
for o in obs:
    if not o.parent: tree(o)
print(len(bpy.data.materials), [m.name for m in bpy.data.materials])
bpy.ops.wm.save_as_mainfile(filepath='/root/bl/c172.blend')

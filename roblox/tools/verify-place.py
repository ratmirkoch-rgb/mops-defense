"""Read back Rojo RBXL chunks and compare packed textures and scripts with source."""
from collections import Counter
import ctypes,ctypes.util,struct,sys,base64,hashlib
from pathlib import Path
lz=ctypes.CDLL(ctypes.util.find_library("lz4"))
z=ctypes.CDLL(ctypes.util.find_library("zstd"))
def number(s,p=0): return struct.unpack_from("<I",s,p)[0]
def string(s,p):
    end=p+4+number(s,p)
    assert end<=len(s)
    return s[p+4:end],end
classes={}
props={}
with open(sys.argv[1],"rb") as f:
    head=f.read(32)
    assert head[:8]==b"<roblox!"
    while True:
        kind,length,n,_=struct.unpack("<4sIII",f.read(16))
        raw=f.read(length or n)
        if length:
            out=ctypes.create_string_buffer(n)
            assert lz.LZ4_decompress_safe(raw,out,length,n)==n
            data=out.raw
        else: data=raw
        if kind==b'END\x00':
            assert data==b'</roblox>'
            break
        if kind==b'INST':
            name,p=string(data,4)
            classes[number(data)]=(name.decode(),number(data,p+1))
        if kind==b'PROP':
            name,count=classes[number(data)]
            prop,p=string(data,4)
            if prop in (b'Source',b'Value',b'Name') and data[p]==1:
                parts=[]
                p+=1
                for _ in range(count):
                    val,p=string(data,p)
                    parts.append(val)
                props[name,prop.decode()]=parts
assert sum(q for _,q in classes.values())==number(head,20)
scripts=[s for (name,key),arr in props.items() if key=='Source' for s in arr]
assert Counter(scripts)==Counter(f.read_bytes() for f in Path("src").glob("*/*.luau"))
pieces=Counter(props['StringValue','Value'])
unique=set()
for folder,w,h in [('islands',1024,577),('scenery',960,540)]:
    for stage in Path('src',folder).iterdir():
        blocks=[f.read_bytes() for f in sorted(stage.glob('*.txt'))]
        for part in blocks:
            assert pieces[part]>0
            pieces[part]-=1
        packed=base64.b64decode(b''.join(blocks),validate=True)
        out=ctypes.create_string_buffer(w*h*4)
        assert z.ZSTD_decompress(out,len(out),packed,len(packed))==len(out)
        unique.add(hashlib.sha256(out.raw).digest())
assert len(unique)==113 and not any(pieces.values())
print('PASS • RBXL readback •',len(scripts),'Luau sources •',len(unique),'distinct textures')

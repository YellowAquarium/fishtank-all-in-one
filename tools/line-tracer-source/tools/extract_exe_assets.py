import pefile, struct, sys, brotli, os
p = pefile.PE(sys.argv[1]); data = open(sys.argv[1],'rb').read(); out=sys.argv[2]
base = p.OPTIONAL_HEADER.ImageBase
def off2va(o):
    for s in p.sections:
        if s.PointerToRawData <= o < s.PointerToRawData + s.SizeOfRawData:
            return base + s.VirtualAddress + (o - s.PointerToRawData)
def va2off(v):
    return p.get_offset_from_rva(v-base)
for key in [b'/index.html', b'/assets/worker-Co282Bzl.js', b'/assets/index-RPBPBMlM.js', b'/assets/index-BaLI-Wp_.css']:
    start = 0
    while True:
        o = data.find(key, start)
        if o < 0: break
        start = o+1
        va = off2va(o)
        pat = struct.pack('<QQ', va, len(key))
        k = data.find(pat)
        if k < 0: continue
        vptr, vlen = struct.unpack('<QQ', data[k+16:k+32])
        try:
            vo = va2off(vptr)
        except Exception: continue
        blob = data[vo:vo+vlen]
        try: raw = brotli.decompress(blob); kind='br'
        except Exception: raw = blob; kind='raw'
        name = key.decode().strip('/').replace('/','_')
        open(os.path.join(out,name),'wb').write(raw)
        print(key, kind, vlen, len(raw), raw[:60])

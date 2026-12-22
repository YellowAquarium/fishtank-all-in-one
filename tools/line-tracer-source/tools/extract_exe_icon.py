import pefile, struct, sys
p = pefile.PE(sys.argv[1]); out = sys.argv[2]
icons = {}; group = None
for e in p.DIRECTORY_ENTRY_RESOURCE.entries:
    if e.id == 3:
        for d in e.directory.entries:
            r = d.directory.entries[0].data.struct
            icons[d.id] = p.get_data(r.OffsetToData, r.Size)
    if e.id == 14:
        d = e.directory.entries[0]; r = d.directory.entries[0].data.struct
        group = p.get_data(r.OffsetToData, r.Size)
_, _, n = struct.unpack('<HHH', group[:6])
ents = []; data = b''
off = 6 + 16 * n
hdr = struct.pack('<HHH', 0, 1, n)
for i in range(n):
    w, h, cc, res, planes, bc, size, nid = struct.unpack('<BBBBHHIH', group[6 + 14 * i: 6 + 14 * (i + 1)])
    img = icons[nid]
    hdr += struct.pack('<BBBBHHII', w, h, cc, res, planes, bc, len(img), off + len(data))
    data += img
open(out, 'wb').write(hdr + data); print(n, 'images')

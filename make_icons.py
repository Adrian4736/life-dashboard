import zlib, struct, math

def png(size, path):
    rows = []
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            u, v = x / size, y / size
            # Hintergrund: dunkel mit sanftem Verlauf
            t = (u + v) / 2
            r = int(124 * t + 11 * (1 - t)); g = int(92 * t + 13 * (1 - t) + 40 * t); b = int(255 * t * .6 + 20)
            # Ring (Ziel-Symbol) in der Mitte
            d = math.hypot(u - .5, v - .5)
            if .20 <= d <= .27 or d <= .07:
                r, g, b = 233, 236, 247
            elif .27 < d <= .30:
                a = (.30 - d) / .03
                r = int(r * (1 - a) + 233 * a); g = int(g * (1 - a) + 236 * a); b = int(b * (1 - a) + 247 * a)
            row += bytes((min(r, 255), min(g, 255), min(b, 255)))
        rows.append(bytes(row))
    raw = b''.join(rows)
    def chunk(tag, data):
        c = struct.pack('>I', len(data)) + tag + data
        return c + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)
    data = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)) \
        + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')
    open(path, 'wb').write(data)

png(192, 'icon-192.png')
png(512, 'icon-512.png')
print('ok')

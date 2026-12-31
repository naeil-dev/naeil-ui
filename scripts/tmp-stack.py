# gdb -batch -p PID -x tmp-stack.py : every thread, by gdb's own unwinder and by frame pointers, plus the raw stack for later symbols
import gdb, struct
gdb.execute('set pagination off'); gdb.execute('set backtrace limit 60')
inf = gdb.selected_inferior(); arch = inf.threads()[0]
mods = []
for l in open('/proc/%d/maps' % inf.pid):
    f = l.split(None, 5); a, b = [int(x, 16) for x in f[0].split('-')]
    if len(f) > 5 and f[5].startswith('/'): mods.append((a, b, int(f[2], 16), f[5].strip(), f[1]))
def where(p):
    for a, b, off, n, perm in mods:
        if a <= p < b and 'x' in perm: return '%s+0x%x' % (n.split('/')[-1], p - a + off)
    return None
for t in sorted(inf.threads(), key=lambda t: t.ptid[1]):
    t.switch(); print('=== tid %d %s' % (t.ptid[1], t.name))
    try: gdb.execute('bt 60')
    except Exception as e: print('bt:', e)
    fr = gdb.newest_frame(); x64 = 'x86-64' in fr.architecture().name()
    reg = lambda n: int(fr.read_register(n)) & 0xffffffffffffffff
    try:
        pc, fp, sp = (reg('rip'), reg('rbp'), reg('rsp')) if x64 else (reg('pc'), reg('x29'), reg('sp'))
        if x64: print('regs', ' '.join('%s=%x' % (r, reg(r)) for r in ('rax', 'rdi', 'rsi', 'rdx', 'r10', 'r8', 'r9')))
        out = [where(pc) or hex(pc)]
        for _ in range(64):
            try: fp, ret = struct.unpack('<QQ', bytes(inf.read_memory(fp, 16)))
            except Exception: break
            out.append(where(ret) or hex(ret))
            if not fp: break
        print('FP ' + ' | '.join(out))
        size = 24576
        while size:
            try: raw = bytes(inf.read_memory(sp, size)); break
            except Exception: size //= 2
        if size: print('SCAN ' + ' | '.join('%x:%s' % (i, w) for i in range(0, size - 7, 8) for w in [where(struct.unpack_from('<Q', raw, i)[0])] if w))
    except Exception as e: print('fp:', e)

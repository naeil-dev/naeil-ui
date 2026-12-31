import { execFileSync, execSync } from 'node:child_process';
import { closeSync, mkdirSync, openSync, readSync, readFileSync, readdirSync, readlinkSync, writeFileSync } from 'node:fs';
const read = p => { try { return readFileSync(p, 'utf8').replaceAll('\0', ' ').trim(); } catch (e) { return '(' + e.code + ')'; } };
/** Every process below this script, found by parent number, never by name. */
export function family() {
  const all = readdirSync('/proc').filter(p => /^\d+$/.test(p)).map(p => { const s = read(`/proc/${p}/stat`); return { pid: +p, ppid: +s.slice(s.lastIndexOf(')') + 2).split(' ')[1], cmd: read(`/proc/${p}/cmdline`) }; });
  const mine = [process.pid]; for (let i = 0; i < mine.length; i++) mine.push(...all.filter(p => p.ppid === mine[i]).map(p => p.pid));
  return all.filter(p => mine.includes(p.pid) && /headless[-_]shell/.test(p.cmd)).map(p => ({ ...p, type: p.cmd.match(/--type=([\w-]+)/)?.[1] ?? 'browser', sub: p.cmd.match(/--utility-sub-type=(\S+)/)?.[1] ?? '' })).filter(p => p.type !== 'zygote');
}
export function stacks(dir, tag, only = () => true) {
  mkdirSync(dir, { recursive: true });
  const list = family().filter(only); writeFileSync(`${dir}/${tag}-processes.txt`, list.map(p => [p.pid, p.ppid, p.type, p.sub, p.cmd].join(' ')).join('\n'));
  for (const p of list) {
    const base = `${dir}/${tag}-${p.type}-${p.pid}`;
    const threads = readdirSync(`/proc/${p.pid}/task`).map(t => { const d = `/proc/${p.pid}/task/${t}/`; return `== ${t} ${read(d + 'comm')} wchan=${read(d + 'wchan')} syscall=${read(d + 'syscall')}\nstat ${read(d + 'stat')}\n${read(d + 'status').split('\n').filter(l => /State|ctxt|Sig(Q|Pnd|Blk)|Seccomp|VmRSS/.test(l)).join('\n')}`; });
    writeFileSync(base + '-threads.txt', threads.join('\n')); writeFileSync(base + '-maps.txt', read(`/proc/${p.pid}/maps`));
    let out; try { out = execFileSync('gdb', ['-batch', '-nx', '-iex', 'set debuginfod enabled off', '-iex', 'set auto-load off', '-p', String(p.pid), '-x', 'scripts/tmp-stack.py'], { encoding: 'utf8', timeout: 90000, maxBuffer: 1e9, stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { out = 'gdb failed ' + e.message + '\n' + (e.stdout ?? ''); }
    writeFileSync(base + '-stacks.txt', out);
  }
  return list.map(p => `${p.pid} ${p.type} ${p.sub}`);
}
export const pause = ms => new Promise(r => setTimeout(r, ms));
export function machine(dir) {
  const sh = c => { try { return execSync(c, { encoding: 'utf8', timeout: 8000 }); } catch (e) { return String(e.message); } };
  const exe = family().find(p => p.type === 'browser'); const file = exe && readlinkSync(`/proc/${exe.pid}/exe`);
  writeFileSync(`${dir}/machine.txt`, [file, file && sh(`readelf -n '${file}' | grep -A1 -i 'build id\\|build-id'; sha256sum '${file}'`), sh('uname -a; nproc; free -m; cat /proc/loadavg; df -h /dev/shm /tmp; cat /proc/pressure/cpu /proc/pressure/memory')].join('\n'));
}
/** Find the marked block in the memory of every page process. */
export function notes() {
  const mark = Buffer.alloc(8); mark.writeDoubleLE(1234567.0625); const found = [];
  for (const p of family().filter(p => p.type === 'renderer')) {
    const fd = openSync(`/proc/${p.pid}/mem`, 'r');
    for (const l of read(`/proc/${p.pid}/maps`).split('\n')) {
      const m = l.match(/^(\w+)-(\w+) rw/); if (!m) continue; const a = parseInt(m[1], 16), size = parseInt(m[2], 16) - a; if (size > 2 ** 30) continue;
      const step = 2 ** 22, buf = Buffer.alloc(step);
      for (let o = 0; o < size; o += step) { let n; try { n = readSync(fd, buf, 0, Math.min(step, size - o), a + o); } catch { continue; }
        for (let i = buf.subarray(0, n).indexOf(mark); i >= 0; i = buf.subarray(0, n).indexOf(mark, i + 8)) if (i % 8 === 0 && i + 56 <= n) found.push([p.pid, ...Array.from({ length: 7 }, (_, k) => buf.readDoubleLE(i + k * 8))]); }
    }
    closeSync(fd);
  }
  return found.filter(f => f[2] >= 1 && f[2] <= 4 && f[3] >= 0 && f[3] < 1e5);
}

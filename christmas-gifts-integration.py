from pathlib import Path
import json, sys
ROOT = Path(__file__).resolve().parent
MODULES = ['christmas-gifts.cjs','christmas-puzzles.cjs','christmas-player-store.cjs','christmas-entry-gate.cjs','christmas-return-gifts.cjs']
ANCHOR = 'const ChristmasCore59=(()=>{'
def bundle(root=ROOT):
    chunks = []
    for name in MODULES:
        code = (root/name).read_text(encoding='utf-8')
        if '</script' in code.lower():
            raise ValueError(f'Unsafe script in {name}')
        chunks.append(json.dumps('./'+name)+':function(module,exports,require){\n'+code+'\n}')
    runtime = (root/'christmas-gifts-runtime.js').read_text(encoding='utf-8')
    if '</script' in runtime.lower():
        raise ValueError('Unsafe runtime script')
    return 'const NexusChristmasModules69=(()=>{const factories={'+','.join(chunks)+'};const cache=Object.create(null);function require(id){if(!Object.hasOwn(factories,id))throw Error("Unknown module "+id);if(!cache[id]){const m={exports:{}};cache[id]=m;factories[id](m,m.exports,require)}return cache[id].exports}return Object.freeze({require})})();\n'+runtime+'\n'
def patch(source, root=ROOT):
    if source.count(ANCHOR) != 1 or 'const NexusChristmasModules69=' in source:
        raise ValueError('Unexpected P06.8 integration anchor or already installed')
    return source.replace(ANCHOR,bundle(root)+ANCHOR,1)
if __name__ == '__main__':
    if len(sys.argv)>1 and sys.argv[1]=='--bundle':
        print(bundle(),end='')
    else:
        cfg=json.loads((ROOT/'current.json').read_text(encoding='utf-8'))
        target=ROOT/cfg['entry']
        source=target.read_text(encoding='utf-8')
        output=patch(source)
        tmp=target.with_suffix('.gifts69.tmp')
        try:
            tmp.write_text(output,encoding='utf-8')
            tmp.replace(target)
        finally:
            tmp.unlink(missing_ok=True)
        print('P06.9 gift core bound to the existing profile and event lifecycle; previous UI preserved.')

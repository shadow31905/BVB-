import hashlib,json,pathlib,re,base64,lz4.block
p=pathlib.Path('game.html');s=p.read_bytes()
d=json.loads(pathlib.Path('qa/r026-patch.json').read_text())
sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(s)==d['base_sha256']
m=re.search(rb'const ngTextureData=(\[[^\]]+\]);',s);arr=json.loads(m[1]);assert len(arr)==10
packed=[]
for i,t in enumerate(arr):
    raw=base64.b64decode(t,validate=True);assert len(raw)==360000
    enc=lz4.block.compress(raw,mode='high_compression',compression=12,store_size=False)
    assert lz4.block.decompress(enc,uncompressed_size=len(raw))==raw
    packed.append(base64.b64encode(enc).decode())
    print('PASS exact lossless texture',i,sha(raw),len(t),len(packed[-1]))
s=s.replace(m[0],('const ngTextureData='+json.dumps(packed,separators=(',',':'))+';').encode(),1)
for label,a,b in d['edits']:
    a,b=a.encode(),b.encode()
    assert s.count(a)==1,label
    s=s.replace(a,b,1)
    print('PASS R02.6',label)
assert sha(s)==d['final_sha256'] and len(s)==d['size'],sha(s)
p.write_bytes(s)
print('PASS exact R02.6',sha(s),len(s))

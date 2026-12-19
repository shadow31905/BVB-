from pathlib import Path
import hashlib, json, subprocess, sys
root=Path(__file__).resolve().parent
config=json.loads((root/'current.json').read_text(encoding='utf-8'))
for script in config['steps']:
    subprocess.run([sys.executable,str(root/script)],cwd=root,check=True)
output=root/config['entry']
with output.open('rb') as f:
    digest=hashlib.sha256()
    for block in iter(lambda:f.read(1024*1024),b''):
        digest.update(block)
info={'version':config['version'],'entry':config['entry'],'size':output.stat().st_size,'sha256':digest.hexdigest()}
(root/'build-info.json').write_text(json.dumps(info,indent=2)+'\n',encoding='utf-8')
print(json.dumps(info,indent=2))

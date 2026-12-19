from pathlib import Path
import subprocess, sys
root=Path(__file__).resolve().parent
for script in ('build.py','orbit-premium.py','orbit-integrated.py'):
    subprocess.run([sys.executable,str(root/script)],cwd=root,check=True)
print('P05.5:',root/'BVB_NEXUS_V61_WEB_P05_5_ORBIT_INTEGRATED.html')

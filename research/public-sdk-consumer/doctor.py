"""DBX-51 environment preflight: presence and hashes are not SDK compatibility."""
import hashlib, json, pathlib, shutil, subprocess, sys

def probe(name):
    path=shutil.which(name)
    if path is None:
        return {'available':False}
    binary=pathlib.Path(path).resolve()
    digest=hashlib.sha256()
    with binary.open('rb') as src:
        for chunk in iter(lambda:src.read(1024*1024),b''):
            digest.update(chunk)
    try:
        run=subprocess.run([str(binary),'--version'],capture_output=True,text=True,timeout=10)
        version=(run.stdout or run.stderr).splitlines()[:1]
    except (OSError,subprocess.TimeoutExpired):
        version=[]
    return {'available':True,'sha256':digest.hexdigest(),'version':version}

report={name:probe(name) for name in ('kova','keel','cc','node','python3')}
report['sdk_compatibility']='not_run'
print(json.dumps(report,indent=2))
sys.exit(0 if report['kova']['available'] else 2)

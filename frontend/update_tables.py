import os
import glob

for path in glob.glob(r'd:\captsone project\frontend\src\pages\*.tsx'):
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    if '<table className="data-table">' in content:
        content = content.replace('<table className="data-table">', '<table className="data-table" style={{ width: \'100%\' }}>')
        with open(path, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated {path}")

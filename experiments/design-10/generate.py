"""Optional text-only design evaluation. Every call consumes the operator's authenticated Codex quota."""
import argparse
import hashlib
import json
import re
import subprocess
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import urlopen

HERE = Path(__file__).resolve().parent
MODEL = 'gpt-6.2-sol'
EFFORT = 'medium'


def digest(data):
    return hashlib.sha256(data).hexdigest()


def entrypoint(row):
    if not row.get('repo'):
        return ''
    url = f"https://raw.githubusercontent.com/{row['repo']}/{row['revision']}/{row['file']}"
    with urlopen(url, timeout=30) as response:
        raw = response.read()
    if digest(raw) != row['sha256']:
        raise ValueError('Skill digest changed for ' + row['id'])
    return raw.decode('utf8')


def evaluate(row, parent):
    stem = row['id']
    target = parent / stem
    skill = entrypoint(row)
    task = (HERE / 'task.txt').read_text()
    facts = (HERE / 'copy.md').read_text()
    prompt = f'OPTIONAL SKILL.md\n{skill}\n\nMATERIAL\n{facts}\n\nDESIGN BRIEF\n{task}'
    target.mkdir(parents=True)
    print('Generating', stem, flush=True)
    with tempfile.TemporaryDirectory() as tmp:
        result = Path(tmp) / 'response.txt'
        args = ['codex', 'exec', '--ignore-user-config', '--no-subagents', '--skip-git-repo-check',
                '--ephemeral', '--json', '--sandbox', 'read-only', '--cd', tmp,
                '--model', MODEL, '--output-last-message', str(result)]
        config = {'model_reasoning_effort': EFFORT, 'model_instructions_file': str(HERE / 'instructions.txt'),
                  'project_doc_max_bytes': 0, 'web_search': 'disabled', 'features.skip_host_skill_discovery': True,
                  'suppress_unstable_features_warning': True}
        for key in ('apps', 'plugins', 'memories', 'hooks', 'shell_tool', 'unified_exec',
                    'multi_agent', 'multi_agent_v2', 'browser_use', 'computer_use', 'image_generation',
                    'view_image', 'code_mode_host'):
            config['features.' + key] = False
        for key, value in config.items():
            args.extend(['-c', key + '=' + json.dumps(value)])
        with (target / 'events.jsonl').open('wb') as events, (target / 'stderr.log').open('wb') as err:
            subprocess.run([*args, '-'], input=prompt.encode(), stdout=events, stderr=err, timeout=420, check=True)
        document = result.read_text()
        if not re.match(r'\s*<!doctype html>', document, re.I):
            raise ValueError('Expected standalone HTML, inspect local events')
        (target / 'index.html').write_text(document)
        metadata = dict(id=stem, generatedAt=datetime.now(timezone.utc).isoformat(), model=MODEL,
                        effort=EFFORT, cli=subprocess.check_output(['codex','--version'],text=True).strip(),
                        inputSha256=digest(prompt.encode()), htmlSha256=digest(document.encode()))
        (target / 'run.json').write_text(json.dumps(metadata,indent=2)+'\n')
        print('Captured', stem, len(document), flush=True)


if __name__ == '__main__':
    rows = [{'id': 'baseline'}] + json.loads((HERE / 'skills.lock.json').read_text())
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output',type=Path)
    parser.add_argument('--only',choices=[r['id'] for r in rows])
    opts = parser.parse_args()
    for item in rows:
        if not opts.only or opts.only == item['id']:
            evaluate(item, opts.output)

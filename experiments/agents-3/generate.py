"""Run one text-only design matrix with the local subscription CLI. Uses quota."""
import argparse
from datetime import datetime, timezone
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent
STUDY = ROOT.parent / 'design-10'
RUNS = json.loads((STUDY / 'runs.json').read_text())
SKILLS = json.loads((STUDY / 'skills.lock.json').read_text())
ROWS = [{'id': 'baseline'}, *SKILLS]


def digest(data):
    return sha256(data).hexdigest()


def inputs(row, cache):
    skill = ''
    if 'repo' in row:
        cache.mkdir(exist_ok=True, parents=True)
        local = cache / row['sha256']
        if not local.exists():
            source = f"https://raw.githubusercontent.com/{row['repo']}/{row['revision']}/{row['file']}"
            with urlopen(source, timeout=30) as response:
                raw = response.read()
            if digest(raw) != row['sha256']:
                raise ValueError('Unexpected upstream digest')
            local.write_bytes(raw)
        raw = local.read_bytes()
        if digest(raw) != row['sha256']:
            raise ValueError('Unexpected cached digest')
        skill = raw.decode()
    facts = (STUDY / 'copy.md').read_text()
    task = (STUDY / 'task.txt').read_text()
    prompt = f'OPTIONAL SKILL.md\n{skill}\n\nMATERIAL\n{facts}\n\nDESIGN BRIEF\n{task}'
    prior = next(r for r in RUNS if r['id'] == row['id'])
    if digest(prompt.encode()) != prior['inputSha256']:
        raise ValueError('Input differs from the original study')
    return prompt


def parse_google(raw, model):
    events = [json.loads(line) for line in raw.splitlines() if line.strip()]
    if events[0]['init']['model'] != model or events[-1]['event'] != 'result':
        raise ValueError('Missing or mismatched Antigravity model')
    if any(e['event'] != 'step_update' or e['step_update']['step_type'] not in ('agent_response', 'user_input')
           for e in events[1:-1]):
        raise ValueError('Inspect unexpected tool or event before publishing')
    result = events[-1]['result']
    if result['status'] != 'SUCCESS' or result['num_turns'] != 1:
        raise ValueError('Incomplete Gemini response')
    return [model], result['response']


def command(provider, tmp, model):
    env = dict(os.environ)
    system = str(STUDY / 'instructions.txt')
    if provider == 'claude':
        env['CLAUDE_CODE_DISABLE_AUTO_MEMORY'] = '1'
        env['CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC'] = '1'
        args = ['claude', '-p', '--output-format', 'json', '--model', model, '--effort', 'medium',
                '--no-session-persistence', '--no-chrome', '--disable-slash-commands', '--setting-sources', '',
                '--strict-mcp-config', '--mcp-config', '{"mcpServers":{}}', '--tools', '',
                '--settings', '{"disableAllHooks":true}', '--system-prompt-file', system]
    else:
        settings = {
            'useG1Credits': False, 'allowNonWorkspaceAccess': False,
            'toolPermission': 'strict', 'disableSlashCommands': True,
            'permissions': {'deny': ['command(*)', 'read_file(*)', 'write_file(*)',
                                     'read_url(*)', 'execute_url(*)', 'mcp(*)']}
        }
        args = ['agy', '--no-server', '--output-format', 'stream-json', '--sandbox', '--model', model,
                '--settings', json.dumps(settings), '--disable-slash-commands', '--print-timeout', '360s']
    return args, env


def capture(provider, row, prompt, target, model):
    target.mkdir(parents=True)
    with tempfile.TemporaryDirectory() as name:
        tmp = Path(name)
        args, env = command(provider, tmp, model)
        supplied = prompt.encode()
        if provider == 'antigravity':
            # This client has no --system-prompt-file flag. Keep the original
            # task bytes intact, preceded by the common generation rules.
            args.append('--print=' + (STUDY / 'instructions.txt').read_text() + '\n' + prompt)
            supplied = b''
        proc = subprocess.run(args, input=supplied, cwd=tmp, env=env, capture_output=True, timeout=420)
        # CLI events can include local details. Keep these private, outside the published tree.
        (target / 'reply.json').write_bytes(proc.stdout)
        (target / 'diagnostics.log').write_bytes(proc.stderr)
        if proc.returncode:
            raise RuntimeError(f'{provider} exited with {proc.returncode}. Check local diagnostics.')
        if provider == 'claude':
            response = json.loads(proc.stdout)
            models = list(response['modelUsage'])
            if response.get('is_error') or response['num_turns'] != 1 or len(models) != 1:
                raise ValueError('Unexpected Claude response')
            text = response['result']
        else:
            models, text = parse_google(proc.stdout, model)
        version = subprocess.check_output([args[0], '--version'], cwd=tmp, stderr=subprocess.DEVNULL, timeout=30)
    save(provider, row, prompt, target, models[0], version.decode().strip(), text)


def save(provider, row, prompt, target, model, version, text, time=None):
    (target / 'raw.txt').write_bytes(text.encode())
    clean = text.strip()
    fence = re.fullmatch(r'```(?:html)?\s*\n(.*?)\n```', clean, re.I | re.S)
    if fence:
        clean = fence[1].strip()
    if not re.match(r'<!doctype html>', clean, re.I) or not clean.lower().endswith('</html>'):
        raise ValueError('Incomplete document, retained raw reply')
    body = (clean + '\n').encode()
    meta = dict(id=row['id'], provider=provider, generatedAt=(time or datetime.now(timezone.utc)).isoformat(),
                model=model, cli=version, effort='medium',
                inputSha256=digest(prompt.encode()), htmlSha256=digest(body), fenced=bool(fence))
    (target / 'index.html').write_bytes(body)
    (target / 'run.json').write_text(json.dumps(meta,indent=2) + '\n')
    print(provider, row['id'], model, len(body), flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('out', type=Path, help='Use a private directory outside the Git tree, e.g. out/agents')
    parser.add_argument('provider', choices=['inputs','claude','antigravity'])
    parser.add_argument('--only', choices=[r['id'] for r in ROWS])
    parser.add_argument('--model')
    opt = parser.parse_args()
    if not opt.out.resolve().is_relative_to(ROOT.parents[1] / 'out'):
        raise SystemExit('Keep local generation in the ignored out/ directory.')
    for row in ROWS:
        if opt.only and row['id'] != opt.only:
            continue
        prompt = inputs(row, opt.out / 'inputs')
        if opt.provider == 'inputs':
            print(row['id'],len(prompt),digest(prompt.encode())[:12],flush=True)
            continue
        target = opt.out / opt.provider / row['id']
        if (target / 'run.json').exists():
            continue
        capture(opt.provider,row,prompt,target,opt.model or ('sonnet' if opt.provider == 'claude' else 'gemini-4-neon-medium'))

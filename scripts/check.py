import json, pathlib, sys
errors, paths = [], []
for f in sorted(pathlib.Path('lessons').rglob('*')):
    p = f.as_posix()
    if not f.is_file() or p == 'lessons/index.json':
        continue
    paths.append(p)
    if f.suffix != '.json':
        continue
    try:
        d = json.loads(f.read_text(encoding='utf-8'))
        if f.name != 'quiz.json':
            continue
        assert d.get('questions'), 'no questions'
        for n, q in enumerate(d['questions'], 1):
            assert q.get('q'), f'Q{n}: missing q'
            a = q.get('answer')
            if q.get('type') == 'text':
                assert a not in (None, '', []), f'Q{n}: missing answer'
                continue
            o = q.get('options') or []
            assert len(o) >= 2, f'Q{n}: needs 2+ options'
            assert len({str(x).strip() for x in o}) == len(o), f'Q{n}: duplicate options'
            assert type(a) is int and 0 <= a < len(o), f'Q{n}: answer out of range'
    except Exception as e:
        errors.append(f'{p}: {e}')
if errors:
    sys.exit('\n'.join(errors))
pathlib.Path('lessons/index.json').write_text(json.dumps({'paths': paths}, separators=(',', ':')) + '\n')
print(len(paths), 'files OK')

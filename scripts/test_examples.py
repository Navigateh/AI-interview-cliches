import json
from pathlib import Path

src = (Path(__file__).resolve().parents[1] / 'data/examples.js').read_text(encoding='utf8')
examples = json.loads(src.split('=', 1)[1].strip().removesuffix(';'))
for qid, code in examples.items():
    exec(compile(code, 'question_' + qid, 'exec'), {})
print('Passed:', len(examples))

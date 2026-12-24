"""Pack a THERMOCLINE board into the short state that tc-map.js v1.1+ reads.

pack(post, prev=None, prior=None, lk=None, searched=None, depth=None, **rest) -> JSON text
post, prev, prior: rows of percents, None for land.
lk: {'F1': 0.929} for cells whose likelihood is not 1. When more than 12 cells
    differ, pass prior as well and the shorter form is chosen.
searched: {'F1': 3} counts of looks with a 15% or better detection chance.
depth: rows of band numbers from 0 (shallowest), None for land; pass DBANDS too.
rest: TITLE, PLAYER, LAST, NORM, MARKS, LINE, ACTIONS, MOVES, DBANDS
    (REVEAL, TARGET at the end).
"""
import json
B = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'

def pack(post, prev=None, prior=None, lk=None, searched=None, depth=None, **rest):
    if rest.get('TARGET') and not rest.get('REVEAL'):
        raise ValueError('TARGET is allowed only with REVEAL=True')
    if lk is not None and prior is not None:
        if len(lk) > 12: lk = None
        else: prior = None
    grids = [('POST', post), ('PREV', prev), ('PRIOR', prior)]
    top = max(v for _, g in grids if g for w in g for v in w if v is not None)
    u = next(x for x in (.01, .02, .03) if top / x < 3843.5)
    out = dict(rest)
    if u != .01: out['U'] = u
    for k, g in grids:
        if g:
            out[k] = '/'.join(''.join('--' if v is None else B[round(v/u)//62] + B[round(v/u) % 62] for v in w) for w in g)
    if lk: out['LK'] = lk
    if searched is not None:
        out['SEARCHED'] = '/'.join(''.join(B[min(61, searched.get(chr(65+r)+str(c), 0))] for c in range(len(post[0]))) for r in range(len(post)))
    if depth is not None:
        out['DEPTH'] = '/'.join(''.join('-' if v is None else str(v) for v in w) for w in depth)
    h = 0
    for k in ('POST', 'PREV', 'PRIOR', 'SEARCHED', 'DEPTH'):
        for c in out.get(k, ''): h = (h*31 + ord(c)) % 99991
    out['CK'] = h
    return json.dumps(out, separators=(',', ':'), ensure_ascii=False)

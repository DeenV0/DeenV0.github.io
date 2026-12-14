"""Score locally against the reference files in an extracted release."""
from pathlib import Path
import argparse, csv, json, math
from collections import Counter
ROOT=Path(__file__).resolve().parent
LABELS=('A','B','tie','neither')

def load(path,field):
    with path.open(encoding='utf-8-sig',newline='') as f:
        rows=csv.DictReader(f) if path.suffix.lower()=='.csv' else (json.loads(line) for line in f if line.strip())
        result={}
        for row in rows:
            k=row['id']
            if not isinstance(k,str) or not k or k in result:raise ValueError('Missing or duplicate ID')
            result[k]=row[field]
    if not result:raise ValueError('Empty file')
    return result

def score_vi(y,p):
    if y.keys()!=p.keys():raise ValueError('A complete matching set of IDs is required')
    if any(x not in LABELS for x in p.values()):raise ValueError('Expected A, B, tie or neither')
    cm=Counter((y[k],p[k]) for k in y)
    n=len(y)
    truth,pred=Counter(y.values()),Counter(p.values())
    tp=sum(cm[z,z] for z in LABELS)
    macro=sum(2*cm[z,z]/max(1,truth[z]+pred[z]) for z in LABELS)/len(LABELS)
    chance=sum(truth[z]*pred[z] for z in LABELS)/n**2
    return dict(n=n,accuracy=tp/n,macro_f1=macro,kappa=(tp/n-chance)/(1-chance) if chance!=1 else None,
                labels=LABELS,rows_truth_columns_pred=[[cm[a,b] for b in LABELS] for a in LABELS])

def score_incidents(y,p):
    if y.keys()!=p.keys():raise ValueError('A complete matching set of IDs is required')
    probs=[float(p[k]) for k in y]
    if not all(math.isfinite(v) and 0<=v<=1 for v in probs):raise ValueError('Probability outside [0,1]')
    return dict(n=len(y),brier=sum((x-int(y[k]))**2 for x,k in zip(probs,y))/len(y))

def run(task,split,path=None):
    if task=='vi':
        truth=load(ROOT/'keys'/f'{split}-vi.jsonl','preference')
        predictions=load(path,'preference') if path else dict.fromkeys(truth,'A')
        return score_vi(truth,predictions)
    if split=='challenge':raise ValueError('challenge is a Vietnamese-only split')
    truth=load(ROOT/'keys'/f'{split}-incidents.csv','over_7d')
    train=load(ROOT/'keys/train-incidents.csv','over_7d')
    probabilities=load(path,'probability') if path else dict.fromkeys(truth,sum(map(int,train.values()))/len(train))
    return score_incidents(truth,probabilities)

if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('task',choices=['vi','incidents'])
    cli.add_argument('split',choices=['train','validation','test','challenge'])
    cli.add_argument('predictions',nargs='?',type=Path,help='Omit to score the constant baseline')
    args=cli.parse_args()
    print(json.dumps(run(args.task,args.split,args.predictions),indent=2))

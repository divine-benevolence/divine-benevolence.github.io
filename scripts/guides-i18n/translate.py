"""Translates what harvest.js found, on this machine, with an open translation model (tencent/Hy-MT3-1.8B, Apache-2.0).

   WORK=work MODEL=/path/to/Hy-MT3-1.8B python translate.py zh ALL       or one guide in place of ALL

   Results go to work/tm_<lang>.sqlite. It can be stopped at any time and goes on where it was. A translation is kept only
   if every tag and every number came through (good()); what fails three times stays in English. About five hours for all
   the guides on four cores with AMX. Needs torch, safetensors and tokenizers."""
import re,json,glob,os,sys,time,random,sqlite3,collections
S=os.path.join(os.environ.get('WORK','work'),'')
NUM=re.compile(r'[0-9]+(?:[.,][0-9]+)*')
TAG=re.compile(r'</?[a-z]{1,2}/?>')
CJK=re.compile(r'[\u4e00-\u9fff]')
def mask(s): return NUM.sub('#',s)
def plain(s): return TAG.sub(' ',s).replace('&lt;','<').replace('&amp;','&')
def keep(s):
    """strings that stay as they are in any language: names, identifiers, code, citations"""
    p=plain(s).strip()
    w=re.findall(r'[A-Za-z][A-Za-z’\'-]*',p)
    if not w: return True
    low=[x for x in w if len(x)>1 and x.islower()]
    if re.fullmatch(r'\S+',p) and (re.search(r'[_./=(){}\[\]<>\\|@#*+]|\d|[a-z][A-Z]|^-',p.strip('.,:;!?()')) or p.isupper()): return True
    if len(w)<=9 and re.search(r'(?:19|20)\d\d[a-z]?$',p) and all(x[0].isupper() or x in('et','al','and','de','van','der','von') for x in w): return True      # Frantar & Alistarh, 2022
    if re.search(r'et al\.,? (?:19|20)\d\d$',p) and len(w)<=5: return True
    if re.search(r'https?://|^[\w.-]+\.(?:com|org|io|ai|dev|net|py|js|md)\b',p) and ' ' not in p: return True
    if not low and all(x.isupper() or len(x)==1 for x in w): return True
    sym=len(re.findall(r'[=_{}()\[\]^*+/\\|<>·×√∑Σ≈≤≥→−⌊⌋]',p)); let=sum(map(len,w))
    if sym and len([x for x in low if len(x)>3])==0 and sym*2>=len(w): return True          # formulas
    return False
def load(d='harvest'):
    """text -> [set of pages, {tag:what}]"""
    T={}
    for f in sorted(glob.glob(S+d+'/*.json')):
        pg=os.path.basename(f)[:-5]
        for t,c in json.load(open(f)):
            e=T.get(t)
            if e is None: T[t]=[{pg},c]
            else: e[0].add(pg)
    return T

SUF=re.compile(r'^(.*?\S)((?: <([a-z]+)>[^<]{1,40} (?:float|int|uint|bool|bit|bits)\w*</\3>)(?: <([a-z]+)>added</\4>)?)$')
def core(t):
    """the part of a text that is translated; build.js puts the rest back: "Step 4: …", and the shape behind a tensor's name"""
    m=SUF.match(t); t=m[1] if m else t
    return re.sub(r'^(?:Step|step) [0-9]+: (?=\S)','',t)
RULE=re.compile(r'\S+ row [0-9]+, column [0-9]+|[0-9]+ (?:of|in) [0-9]+')          # build.js knows these by itself
def capitals(t,vocab):
    """USE CASES is written in capitals, NVIDIA is a name"""
    p=plain(t); w=re.findall(r'[A-Za-z]{2,}',p)
    return bool(w) and all(x.isupper() for x in w) and any(len(x)>=4 and vocab[x.lower()]>=25 for x in w)
import importlib,torch
from tokenizers import Tokenizer
import lean
LANG=sys.argv[1]; _g=importlib.import_module('glossary_'+LANG); GLOSS,fix=_g.GLOSS,_g.fix
LN={'zh':'简体中文','ko':'韩语'}[LANG]
TOPIC={'model-optimization':'模型优化','quantization':'神经网络量化','training':'大模型训练','reinforcement-learning':'强化学习','hardware':'AI 硬件设计','language-modelling':'语言模型','vision':'计算机视觉','nvidia':'英伟达 GPU','inference':'模型推理','agents':'AI 智能体','chips':'芯片设计','software':'AI 软件工具','design-patterns':'设计模式','pytorch-essentials':'PyTorch','models':'AI 模型架构','code':'编程面试算法','metrics':'评估指标','evals':'大模型评测基准','object-detection':'目标检测','vectorization':'向量化编程','programming':'编程','machine-learning':'机器学习','math':'机器学习数学','jax-essentials':'JAX','export':'模型导出与部署','huggingface':'Hugging Face','computational-photography':'计算摄影','security':'AI 安全','jepa':'JEPA 世界模型','components':'电子产品内部构造','beyond-language':'多模态与世界模型'}
def tags(s): return sorted(TAG.findall(s))
def nested(s):
    st=[]
    for m in re.finditer(r'<(/?)([a-z]{1,2})(/?)>',s):
        if m[3]: continue
        if m[1]:
            if not st or st.pop()!=m[2]: return False
        else: st.append(m[2])
    return not st
_EN=re.compile(r'([0-9]+(?:[.,][0-9]+)*)\s*[-+]?\s*(thousand|million|billion|trillion|[kKMBT])(?![A-Za-z])')
_ZH=re.compile(r'([0-9]+(?:[.,][0-9]+)*)\s*[多余+]?\s*(万亿|百万|千万|十亿|千|万|亿|[KMBT](?![A-Za-z]))')
_UN=dict(k=1e3,K=1e3,thousand=1e3,M=1e6,million=1e6,B=1e9,billion=1e9,T=1e12,trillion=1e12,千=1e3,万=1e4,百万=1e6,千万=1e7,亿=1e8,十亿=1e9,万亿=1e12)
def _v(x): return float(x.replace(',','')) if re.fullmatch(r'[0-9]{1,3}(,[0-9]{3})+(\.[0-9]+)?|[0-9]+(\.[0-9]+)?',x) else None
def numbers(a,b):
    """numbers of the English that are missing in the translation; 400 million may have become 4 亿"""
    nb=set(NUM.findall(b)); flat=''.join(b.split()); gone=[x for x in NUM.findall(a) if len(x)>1 and x not in nb and x.rstrip('.,') not in flat]
    if not gone: return []
    val=[_v(x)*_UN[u] for x,u in _ZH.findall(b) if _v(x) is not None]+[_v(x) for x in nb if _v(x) is not None]; en=dict(_EN.findall(a))
    def there(x):
        v=_v(x)
        if v is None: return False
        v*=_UN.get(en.get(x),1); return any(abs(v-w)<=1e-6*max(v,1) for w in val)
    return [x for x in gone if not there(x)]
def good(src,out):
    if not out: return 'empty'
    if tags(src)!=tags(out): return 'tags'
    if not nested(out): return 'nest'
    a,b=plain(src),plain(out)
    if not CJK.search(b) and LANG=='zh': return 'nocjk'
    if len(b)>len(a)*1.6+14: return 'long'
    if len(a)>60 and len(b)<len(a)*0.16: return 'short'
    if numbers(a,b): return 'nums'
    if re.search(r'(.{2,12})\1{4,}',b) and not re.search(r'(.{2,12})\1{3,}',a): return 'loop'
    return ''
def prompt(src,topic):
    g=[(e,z) for rx,e,z in GLOSS if rx.search(plain(src))][:12]
    head='参考下面的翻译：\n'+''.join(f'{e} 翻译成 {z}\n' for e,z in g)+'\n' if g else ''
    return f'请将以下{topic}技术教程的文本准确翻译为{LN}，只输出译文，不要解释。文中的 <a>…</a>、<b/> 等标签必须原样保留，数量不变。\n\n{head}【待翻译文本】\n{src}'
def feed(t):
    s=unesc(t); w=re.findall(r'[A-Za-z]{2,}',plain(t))
    return TAG.sub(lambda m:m[0].lower(),s.capitalize()) if w and all(x.isupper() for x in w) else s
def unesc(t): return t.replace('&lt;','<').replace('&amp;','&')
def finish(src,out):
    s=unesc(src); parts=re.split(r'(</?[a-z]{1,2}/?>)',out); tg=set(tags(s))
    return fix(src,''.join(p if p in tg else p.replace('&','&amp;').replace('<','&lt;') for p in parts))
def check(src,out,fin):
    s=unesc(src); out=re.sub(r'\s*\n\s*',' ',out)
    why='cut' if fin=='length' else good(s,out)
    if why=='nocjk' and len(s)<60 and out.strip()==s.strip() and not re.search(r'[a-z]{4}',plain(s)): return src,''          # a name or a formula: the same in both
    return (finish(src,out),'') if not why else (out,why)
def todo_list(have):
    T=load(); tm={}
    f=S+f'missing_{LANG}.json'; need={t for g,t in json.load(open(f))} if os.path.exists(f) else None      # from build.js: what no dictionary knows yet
    masks={mask(s) for s in have}; todo=[]; vocab=collections.Counter(w for t in T for w in re.findall(r'[a-z]{2,}',t))
    for r in ([sys.argv[2]] if sys.argv[2]!='ALL' else sorted({os.path.basename(f).split('__')[0] for f in glob.glob(S+'harvest/*.json')})):
        for t,(pg,c) in T.items():
            if not any(p.startswith(r+'__') for p in pg): continue
            if need is not None and t not in need: continue
            t=core(t)
            if t in have or unesc(t) in tm or RULE.fullmatch(t) or (keep(t) and not capitals(t,vocab)): continue
            m=mask(t)
            if m in masks: continue
            masks.add(m); todo.append((t,TOPIC[r],r))
    return todo
H=os.environ['MODEL']; tk=Tokenizer.from_file(H+'/tokenizer.json'); M=lean.Lean(H,128); EOS={120020,120007,120001,120002}
HEAD,TAIL='<｜hy_begin▁of▁sentence｜><｜hy_User｜>','<｜hy_Assistant｜>'
enc=lambda t:tk.encode(t,add_special_tokens=False).ids
PRE={}
def prefix(t):
    """the instruction is the same for a whole guide: worked out once"""
    if t not in PRE:
        PRE.clear(); I=torch.tensor([enc(t)]); n=I.shape[1]; C=M.cache(1,n)
        M.forward(I,torch.arange(n)[None],C,0,torch.ones(n,n,dtype=torch.bool).tril()[None]); PRE[t]=(C,n)
    return PRE[t]
@torch.inference_mode()
def stream(jobs,done):
    """jobs: iterator of (key, prompt, most new words, temperature), all with the same head, long ones first. done(key,text,finish)"""
    jobs=iter(jobs); head=None; nxt=next(jobs,None)
    if nxt is None: return
    k=nxt[1].index('\n\n')+2; head=nxt[1][:k]; C0,P=prefix(HEAD+head)
    def take():
        nonlocal nxt
        if nxt is None: return None
        j=nxt; assert j[1].startswith(head); nxt=next(jobs,None); return (j[0],enc(j[1][k:]+TAIL),j[2],j[3])
    wait=[]; rows=[]; C=None; R=T=0; ln=torch.zeros(0,dtype=torch.long); nx=torch.zeros(0,dtype=torch.long)
    while True:
        while len(wait)<48:
            j=take()
            if j is None: break
            wait.append(j)
        need=P+max([len(w[1])+w[2] for w in wait[:48]]+[int(l)+r[2]-len(r[1]) for r,l in zip(rows,ln.tolist())]+[0])+2
        if C is None or (not rows and wait) or need>T or need*1.6<T:                  # the table of slots: as wide as what is coming
            nT=int(need*1.06)+4; nR=max(8,min(int(os.environ.get('BM','128')),int(os.environ.get('BT','44000'))//nT)); nR=max(nR,len(rows))
            if nT!=T or nR!=R:
                D=M.cache(nR,nT)
                if rows:
                    t=int(ln.max())
                    for (a,b),(c,d) in zip(D,C): a[:len(rows),:,:t]=c[:len(rows),:,:t]; b[:len(rows),:,:t]=d[:len(rows),:,:t]
                C=D; R,T=nR,nT
        free=R-len(rows)
        if wait and (free>=min(len(wait),12) or not rows):
            new=wait[:free]; fit=1
            while fit<len(new) and (fit+1)*max(len(w[1]) for w in new[:fit+1])<=2400: fit+=1
            new=new[:fit]; wait=wait[fit:]; n=len(new); L=max(len(w[1]) for w in new); a=len(rows)
            x=torch.full((n,L),120002)
            for i,w in enumerate(new): x[i,:len(w[1])]=torch.tensor(w[1])
            Cn=[(K[a:a+n],V[a:a+n]) for K,V in C]
            for (K,V),(k0,v0) in zip(Cn,C0): K[:,:,:P]=k0; V[:,:,:P]=v0
            tri=torch.ones(L,P+L,dtype=torch.bool).tril(P)[None].expand(n,L,P+L)
            l=torch.tensor([len(w[1]) for w in new]); lg=M.forward(x,(P+torch.arange(L))[None].expand(n,L),Cn,P,tri,last=l-1)
            rows+=[(w[0],[],w[2],w[3]) for w in new]; ln=torch.cat([ln,P+l]); first=pick(lg,[w[3] for w in new]); nx=torch.cat([nx,first]); fresh=range(a,a+n)
            for q in fresh: note(rows[q],int(nx[q]))
        elif rows:
            lg=M.step(nx,ln,C); ln=ln+1; nx=pick(lg,[r[3] for r in rows])
            for r,t in zip(rows,nx.tolist()): note(r,t)
        elif not wait: return
        over=[q for q,r in enumerate(rows) if r[1] and (r[1][-1]<0)]
        for q in reversed(over):                                     # the last row moves into the place that came free
            r=rows[q]; done(r[0],tk.decode([t for t in r[1] if t>=0]).strip(),'length' if r[1][-1]==-1 else 'stop'); e=len(rows)-1
            if q!=e:
                t=int(ln[e])
                for K,V in C: K[q,:,:t]=K[e,:,:t]; V[q,:,:t]=V[e,:,:t]
                rows[q]=rows[e]; ln[q]=ln[e]; nx[q]=nx[e]
            rows.pop(); ln=ln[:e].clone(); nx=nx[:e].clone()
def note(r,t):
    if t in EOS: r[1].append(-2)
    else:
        r[1].append(t)
        if len(r[1])>=r[2]: r[1].append(-1)
def pick(lg,temps):
    o=lg.argmax(-1)
    hot=[i for i,t in enumerate(temps) if t]
    if hot:
        v,ix=lg[hot].float().topk(20); p=(v/temps[hot[0]]).softmax(-1); c=p.cumsum(-1)-p; p=p.masked_fill(c>0.6,0); o[hot]=ix.gather(1,torch.multinomial(p,1))[:,0]
    return o
def pieces(t):
    """sentences; an element that runs over several keeps them together"""
    out=[]; cur=''
    for p in re.split(r'((?:(?<=[.!?:;—])|(?<=[.!?][”")]))\s+(?=(?:</?[a-z]{1,2}/?>)*[A-Z“(0-9<]))',t):
        cur+=p
        if cur.strip() and nested(cur) and re.search(r'[.!?:;—][”")]?(?:</[a-z]+>)*$',cur.strip()): out.append(cur.strip()); cur=''
    if cur.strip(): out.append(cur.strip())
    return out
def repair(db):
    """what build.js still misses: once more sentence by sentence, and texts that differ only in numbers one by one"""
    miss=json.load(open(S+f'missing_{LANG}.json')); vocab=collections.Counter(w for g,t in miss for w in re.findall(r'[a-z]{2,}',t)); todo={}
    same={mask(r[0]) for r in db.execute("select src from tm where why='nocjk'")}                 # names and formulas: the model left them as they were
    for g,t in miss:
        t=core(t)
        if mask(t) in same: continue
        if not keep(t) and t not in todo and re.search(r'[a-z]{3}',re.sub(r'\b(?:clip|round|mean|min|max|log|std|sum|sqrt|softmax|atan|ln|exp|ci|var|argmax)\b','',plain(t))): todo[t]=TOPIC[g]
    got={}; fail={}; P={t:pieces(t) for t in todo}; by=collections.defaultdict(set)
    for t,ps in P.items():
        for p in ps: by[todo[t]].add(p)
    print('repair',len(todo),'texts',sum(map(len,by.values())),'pieces',flush=True)
    for top,ps in by.items():
        left=sorted(ps,key=lambda p:-len(p))
        for temp in (0,.7,.9):
            again=[]
            def done(k,out,fin):
                if keep(k): got[k]=k; return
                o,w=check(k,out,fin)
                if w: again.append(k); fail[k]=w
                else: got[k]=o
            stream([(p,prompt(feed(p),top),int(len(p)*.55)+40,temp) for p in left],done); left=sorted(again,key=lambda p:-len(p))
        print(time.strftime('%T'),top,len(ps),'pieces,',len(left),'failed',flush=True)
    n=0
    for t,ps in P.items():
        if all(p in got for p in ps): db.execute('insert or replace into tm values(?,?,?)',(t,fix(t,''.join(got[p] for p in ps)),'')); n+=1
        else: db.execute('insert or replace into tm values(?,?,?)',(t,None,'pieces'))
    db.commit(); print('REPAIRED',n,'of',len(todo),collections.Counter(fail[p] for ps in P.values() for p in ps if p not in got),flush=True)
def main():
    db=sqlite3.connect(S+f'tm_{LANG}.sqlite',timeout=120); db.execute('create table if not exists tm(src text primary key,out text,why text)'); db.commit()
    if sys.argv[2]=='REPAIR': return repair(db)
    have={r[0] for r in db.execute("select src from tm")}; todo=todo_list(have)
    if len(sys.argv)>3: random.seed(5); todo=random.sample(todo,min(int(sys.argv[3]),len(todo)))
    print('todo',len(todo),'chars',sum(len(t[0]) for t in todo),flush=True)
    t0=time.time(); n=ch=0; st=collections.Counter(); repos=list(dict.fromkeys(t[2] for t in todo)); said=[t0]
    for r in repos:
        again=[]; temp=0
        def jobs(L,temp):
            for t,o,w in L: s=feed(t[0]); yield ((t,o,w),prompt(s,t[1]),int(len(s)*.55)+30,temp)
        def done(key,out,fin):
            nonlocal n,ch
            t,o0,w0=key; o,w=check(t[0],out,fin)
            if not w: db.execute('insert or replace into tm values(?,?,?)',(t[0],o,'')); st['ok' if not temp else 'retried']+=1
            else: again.append((t,o if w0 is None else o0,w if w0 is None else w0))
            if not temp: n+=1; ch+=len(t[0])
            if time.time()-said[0]>20:
                said[0]=time.time(); db.commit(); gb=int(re.search(r'RssAnon:\s*(\d+)',open('/proc/self/status').read())[1])/1e6
                print(time.strftime('%T'),r,temp,collections.Counter(a[2] for a in again).most_common(4),n,'/',len(todo),round(ch/(time.time()-t0)),'ch/s',dict(st),round(gb,1),'GB',flush=True)
                if gb>float(os.environ.get('GB','11')): print('starting again',flush=True); db.close(); os.execv(sys.executable,[sys.executable]+sys.argv)     # the libraries keep what they once took
        L=[(t,None,None) for t in sorted((t for t in todo if t[2]==r),key=lambda t:-len(t[0]))]
        for temp in (0,.7,.7):
            again=[]; stream(jobs(L,temp),done); L=sorted(again,key=lambda a:-len(a[0][0]))
        for t,o,w in L: db.execute('insert or replace into tm values(?,?,?)',(t[0],o,w)); st[w]+=1
        db.commit(); print('GUIDE DONE',r,time.strftime('%T'),n,'/',len(todo),round(ch/(time.time()-t0)),'ch/s',dict(st),flush=True)
    print('ALL DONE',flush=True)
if __name__=='__main__': main()

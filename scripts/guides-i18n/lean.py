"""The translation model with weights packed for AMX, a preallocated cache and a shared prompt prefix."""
import json,torch,os
import torch.nn.functional as F
from safetensors.torch import load_file
LP=torch.ops.mkldnn._linear_pointwise
class Lean:
    def __init__(s,path,bs=128):
        c=json.load(open(path+'/config.json')); w=load_file(path+'/model.safetensors'); w={k.removeprefix('model.'):v.to(torch.bfloat16) for k,v in w.items()}
        s.H,s.KH,s.D,s.N=c['num_attention_heads'],c['num_key_value_heads'],c['head_dim'],c['num_hidden_layers']; s.eps=c['rms_norm_eps']; s.G=s.H//s.KH
        rs=c['rope_scaling']; base=c['rope_theta']*rs['alpha']**(s.D/(s.D-2)); s.inv=1/(base**(torch.arange(0,s.D,2).float()/s.D))
        pk=lambda t:torch.ops.mkldnn._reorder_linear_weight(t,bs)
        s.emb=w['embed_tokens.weight'].clone(); s.head=pk(w['lm_head.weight'] if 'lm_head.weight' in w else s.emb); s.norm=w['norm.weight'].clone(); s.L=[]
        for i in range(s.N):
            g=lambda n:w[f'layers.{i}.{n}.weight'].clone()
            s.L.append(dict(n1=g('input_layernorm'),n2=g('post_attention_layernorm'),q=pk(g('self_attn.q_proj')),k=pk(g('self_attn.k_proj')),v=pk(g('self_attn.v_proj')),o=pk(g('self_attn.o_proj')),qn=g('self_attn.q_layernorm' if f'layers.{i}.self_attn.q_layernorm.weight' in w else 'self_attn.query_layernorm'),kn=g('self_attn.k_layernorm' if f'layers.{i}.self_attn.k_layernorm.weight' in w else 'self_attn.key_layernorm'),g=pk(g('mlp.gate_proj')),u=pk(g('mlp.up_proj')),d=pk(g('mlp.down_proj'))))
    def rms(s,x,w): f=x.float(); n=torch.linalg.vector_norm(f,2,-1,keepdim=True); return f.mul_(torch.rsqrt(n*n/f.shape[-1]+s.eps)).mul_(w.float()).to(torch.bfloat16)
    def cache(s,B,T): return [(torch.zeros(B,s.KH,T,s.D,dtype=torch.bfloat16),torch.zeros(B,s.KH,T,s.D,dtype=torch.bfloat16)) for _ in range(s.N)]
    def rope(s,pos):
        a=pos[...,None].float()*s.inv; a=torch.cat((a,a),-1)[:,None]; return a.cos(),a.sin()
    def step(s,ids,ln,C):
        """one word for every row: ids [B]; row r has ln[r] columns in the cache"""
        B=len(ids); x=F.embedding(ids,s.emb); cos,sin=s.rope(ln[:,None]); T=int(ln.max())+1; r=torch.arange(B)
        m=(torch.arange(T)[None]<=ln[:,None])[:,None,None].expand(B,1,s.G,T); P0=lambda f,w:LP(f,w,None,'none',[],'')
        def rot(z): f=z.float(); a,b=f.chunk(2,-1); return (f*cos+torch.cat((-b,a),-1)*sin).to(torch.bfloat16)
        for l,(K,V) in zip(s.L,C):
            f=s.rms(x,l['n1']); q=rot(s.rms(P0(f,l['q']).view(B,s.H,1,s.D),l['qn'])); k=rot(s.rms(P0(f,l['k']).view(B,s.KH,1,s.D),l['kn']))
            K[r,:,ln]=k[:,:,0]; V[r,:,ln]=P0(f,l['v']).view(B,s.KH,s.D)
            a=F.scaled_dot_product_attention(q.view(B,s.KH,s.G,s.D),K[:B,:,:T],V[:B,:,:T],attn_mask=m).reshape(B,-1)
            x=x+P0(a,l['o']); f=s.rms(x,l['n2']); x=x+P0(F.silu(P0(f,l['g']))*P0(f,l['u']),l['d'])
        return P0(s.rms(x,s.norm),s.head)
    def forward(s,ids,pos,C,at,mask,last=True):
        """ids [B,n]; the cache holds `at` columns already; mask [B,n,at+n], True = look"""
        B,n=ids.shape; x=F.embedding(ids,s.emb); cos,sin=s.rope(pos); T=at+n
        m=mask[:,None].repeat(1,1,s.G,1)                    # four query heads share one key head: put them one below the other
        def rot(z): f=z.float(); a,b=f.chunk(2,-1); return (f*cos+torch.cat((-b,a),-1)*sin).to(torch.bfloat16)
        for l,(K,V) in zip(s.L,C):
            h=s.rms(x,l['n1']); f=h.view(B*n,-1); P=lambda w:LP(f,w,None,'none',[],'')
            q=s.rms(P(l['q']).view(B,n,s.H,s.D),l['qn']).transpose(1,2); k=s.rms(P(l['k']).view(B,n,s.KH,s.D),l['kn']).transpose(1,2); v=P(l['v']).view(B,n,s.KH,s.D).transpose(1,2)
            K[:,:,at:T]=rot(k); V[:,:,at:T]=v; q=rot(q).reshape(B,s.KH,s.G*n,s.D)
            a=F.scaled_dot_product_attention(q,K[:,:,:T],V[:,:,:T],attn_mask=m).view(B,s.H,n,s.D).transpose(1,2).reshape(B*n,-1)
            x=x+LP(a,l['o'],None,'none',[],'').view(B,n,-1)
            f=s.rms(x,l['n2']).view(B*n,-1); x=x+LP(F.silu(LP(f,l['g'],None,'none',[],''))*LP(f,l['u'],None,'none',[],''),l['d'],None,'none',[],'').view(B,n,-1)
        if last is True: x=x[:,-1]
        elif last is not False: x=x[torch.arange(B),last]                # the last word of every row
        return LP(s.rms(x,s.norm).reshape(-1,x.shape[-1]),s.head,None,'none',[],'')

import re
# English | Chinese ; matched as whole words, plural too, case-insensitive unless it starts with =
T='''token|词元
tokenizer|分词器
tokenization|分词
transformer|Transformer
embedding|嵌入
attention head|注意力头
multi-head|多头
checkpoint|检查点
calibration|校准
calibrate|校准
zero-point|零点
zero point|零点
per-channel|逐通道
per-tensor|逐张量
per-token|逐词元
rounding|舍入
clipping|截断
outlier|离群值
quantizer|量化器
weight decay|权重衰减
fine-tuning|微调
fine-tune|微调
pre-training|预训练
post-training|后训练
distillation|蒸馏
teacher|教师模型
student|学生模型
pruning|剪枝
sparsity|稀疏性
low-rank|低秩
mixture of experts|混合专家
expert|专家
router|路由器
logit|logits
softmax|softmax
residual stream|残差流
residual|残差
skip connection|跳跃连接
feed-forward|前馈
layer norm|层归一化
batch norm|批归一化
gradient|梯度
gradient descent|梯度下降
backpropagation|反向传播
backward pass|反向传播
forward pass|前向传播
learning rate|学习率
loss|损失
overfitting|过拟合
optimizer|优化器
batch|批次
mini-batch|小批量
epoch|轮次
throughput|吞吐量
latency|延迟
speculative decoding|投机解码
KV cache|KV 缓存
prefill|预填充
decode|解码
decoding|解码
context window|上下文窗口
prompt|提示
hallucination|幻觉
agent|智能体
tool call|工具调用
harness|运行框架
benchmark|基准测试
eval|评测
reward|奖励
reward model|奖励模型
policy|策略
rollout|轨迹采样
value function|价值函数
state|状态
bootstrapping|自举
inference|推理
serving|推理服务
kernel|内核
convolution kernel|卷积核
die|裸片
wafer|晶圆
yield|良率
lane|通道
thread|线程
warp|warp
register|寄存器
bandwidth|带宽
pipeline|流水线
systolic array|脉动阵列
tape-out|流片
interconnect|互连
feature map|特征图
receptive field|感受野
backbone|主干网络
neck|颈部网络
anchor|锚框
bounding box|边界框
ground truth|真实标签
stride|步幅
padding|填充
kernel size|卷积核大小
convolution|卷积
depthwise|深度可分离
segmentation|分割
patch|图像块
diffusion|扩散
latent|潜变量
world model|世界模型
decorator|装饰器
hook|钩子
singleton|单例
factory|工厂
closure|闭包
slice|切片
broadcasting|广播
vectorization|向量化
loop|循环
stack|栈
heap|堆
hash map|哈希表
linked list|链表
two pointers|双指针
sliding window|滑动窗口
binary search|二分查找
dynamic programming|动态规划
backtracking|回溯
eigenvalue|特征值
eigenvector|特征向量
singular value|奇异值
entropy|熵
cross-entropy|交叉熵
likelihood|似然
prior|先验
posterior|后验
variance|方差
bias|偏差
bias term|偏置项
standard deviation|标准差
demosaicing|去马赛克
exposure|曝光
aperture|光圈
shutter|快门
jailbreak|越狱
prompt injection|提示注入
red teaming|红队测试
weights|权重
parameter|参数
activation|激活
lab|实验
walkthrough|分步演示
chapter|章
rung|阶梯
big picture|全景图
'''
# words with another everyday meaning are only given when a neighbour makes the technical one likely
NEED={'kernel':r'cuda|gpu|gpu|matmul|fuse|fusion|compil|launch|blas|micro|driver','stack':r'push|pop|monotonic|call stack|lifo','heap':r'push|pop|priority|top-k|heapq|alloc|memory','prior':r'bayes|posterior|distribution|gaussian','state':r'action|policy|mdp|markov|bellman|reward','loop':r'for |while|python|iter','yield':r'wafer|die|defect|fab|chip','register':r'cpu|gpu|simd|avx|load|byte|bit','lane':r'simd|warp|pcie|nvlink|vector|avx|gpu','neck':r'backbone|head|fpn|detector','patch':r'image|vit|token|pixel|embed','policy':r'reward|action|gradient|rl\b|ppo|q-|state|agent','router':r'expert|moe|agent|llm|model','expert':r'moe|mixture|router','teacher':r'student|distil|logit|soft','student':r'teacher|distil','bias':r'variance|estimat|dataset|judge|sampl|induct','factory':r'pattern|object|class|creat|func','exposure':r'camera|photo|shutter|sensor|image|light|iso|stop','slice':r'array|tensor|list|index|\[','thread':r'cpu|gpu|cuda|warp|block|lock|python|process','anchor':r'box|detect|yolo|iou|ssd','weights':r'.','batch':r'.','decode':r'prefill|token|llm|gpu','state ':'x','padding':r'.','die':r'chip|wafer|nvidia|mm|silicon|transistor|gpu|cpu|reticle','latent':r'.','harness':r'agent|eval|model|tool|test','bootstrapping':r'.','stride':r'.','residual':r'.','activation':r'.','parameter':r'model|weight|billion|layer|net','loss':r'train|gradient|model|minim|function|cross|entropy|curve|epoch|class|batch|token','student ':'x','chapter':r'.','eval':r'model|bench|score|task|llm','rung':r'.','pipeline':r'.','entropy':r'.','hook':r'forward|backward|module|pytorch|agent|register','reward':r'.','lab':r'.','likelihood':r'.'}
class _Both:                                          # the term, and a neighbour that makes the technical meaning likely
    def __init__(s,a,b): s.a,s.b=a,b
    def search(s,t): return s.a.search(t) and (s.b is None or s.b.search(t))
GLOSS=[]
for l in T.strip().split('\n'):
    e,z=l.split('|'); n=NEED.get(e)
    rx=r'(?<![\w-])'+re.escape(e).replace(r'\ ',r'[ -]')+r'(?:s|es)?(?![\w])'
    GLOSS.append((_Both(re.compile(rx,re.I),re.compile(n,re.I) if n and n!='.' else None),e,z))
GLOSS.sort(key=lambda g:-len(g[1]))
# known slips, corrected only when the English has the word
FIX=[(r'transformer','变压器','Transformer'),(r'\btokens?\b','令牌','词元'),(r'\btokens?\b','代币','词元'),(r'\btokens?\b','标记符','词元'),(r'\btokens?\b','分词(?!器|化|法|结果|方)','词元'),(r'\bdie\b','死亡',''),(r'hugging face','拥抱脸','Hugging Face'),(r'\bagents?\b','代理商?','智能体'),(r'pytorch','派托奇','PyTorch')]
def fix(src,o):
    p=src.lower()
    for need,a,b in FIX:
        if b and re.search(need,p) and not (need.startswith('transformer') and re.search(r'volt|power supply|winding|coil',p)) and not (a.startswith('代理') and 'proxy' in p): o=re.sub(a,b,o)
    o=re.sub(r'(?<=[\u4e00-\u9fff]),(?=[\u4e00-\u9fff])','，',o)
    o=re.sub(r'(?<=[\u4e00-\u9fff])\?(?=\s|$|<)','？',o); o=re.sub(r'(?<=[\u4e00-\u9fff]);(?=[\u4e00-\u9fff ])','；',o)
    o=re.sub(r'(?<=[\u4e00-\u9fff])(?=[A-Za-z0-9])|(?<=[A-Za-z0-9%])(?=[\u4e00-\u9fff])',' ',o)   # a space between Chinese and Latin
    return re.sub(r'  +',' ',o).strip()

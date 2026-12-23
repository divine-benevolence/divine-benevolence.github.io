<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:000000,100:000000&height=180&section=header&text=Karamjot%20Singh&fontSize=48&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=AI+Research+Scientist+%C2%B7+Model+Optimization+%C2%B7+NUS+Singapore&descSize=15&descAlignY=62&descColor=555555" width="100%" />

[![Typing SVG](https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=500&size=18&duration=2800&pause=900&color=FFFFFF&center=true&vCenter=true&width=700&height=45&lines=Quantization+%C2%B7+AWQ+%C2%B7+GPTQ+%C2%B7+SmoothQuant;HPC+Inference+%C2%B7+vLLM+%C2%B7+TensorRT-LLM;LLM+Architecture+%C2%B7+Agents+%C2%B7+Evals;Model+Optimization+Researcher+%40+NUS)](https://git.io/typing-svg)

</div>

---

AI Research Scientist · Model Optimization · **NUS Singapore** · [HuggingFace → karamjotsingh](https://huggingface.co/karamjotsingh)

Karamjot Singh · GitHub: **divine-benevolence** (previously karam-nus)

<div align="center">

[![Interactive Knowledge Base](https://img.shields.io/badge/Interactive_Knowledge_Base-Open-ffffff?style=for-the-badge&labelColor=111111&color=222222)](https://divine-benevolence.github.io/)

</div>

---

## Knowledge Base

<details>
<summary><kbd>LANGUAGE MODELLING</kbd> &nbsp;·&nbsp; 43 chapters &nbsp;<a href="https://divine-benevolence.github.io/language-modelling/">↗</a></summary>
<br>

Transformers end to end — attention, training, quantization, serving

**Foundations**

`01` [Introduction](https://divine-benevolence.github.io/language-modelling/01_introduction) · text → tokens → tensors → the next token  
`02` [Embeddings & Positional Encodings](https://divine-benevolence.github.io/language-modelling/02_embeddings) · embedding tables, RoPE and its long-context extensions  
`03` [The Transformer](https://divine-benevolence.github.io/language-modelling/03_the_transformer) · a modern decoder block with every tensor shape  
`04` [Attention: SDPA & Multi-Head](https://divine-benevolence.github.io/language-modelling/04_attention_sdpa_and_mha) · Q/K/V, masking, FlashAttention, sinks and gates

**Architectures**

`05` [GQA, MQA, MLA & Sparse Attention](https://divine-benevolence.github.io/language-modelling/05_attention_gqa_mqa_mla) · shrinking the KV cache; sparse and hybrid attention  
`06` [Decoder-Only Models](https://divine-benevolence.github.io/language-modelling/06_decoder_only_models) · the 2026 model families, open and closed  
`07` [Encoders & Seq2Seq](https://divine-benevolence.github.io/language-modelling/07_encoder_and_seq2seq_models) · BERT to ModernBERT, T5, embedding and reranking models  
`08` [Multimodal Models](https://divine-benevolence.github.io/language-modelling/08_multimodal_models) · vision encoders, image tokens, audio, native multimodality

**Training**

`09` [Data for LLMs & VLMs](https://divine-benevolence.github.io/language-modelling/09_data_for_llms) · every training phase’s data, formats and shapes  
`10` [Pre-Training at Scale](https://divine-benevolence.github.io/language-modelling/10_pretraining_at_scale) · objectives, WSD schedules, stability, FP8, compute budgets  
`11` [Optimizers & Loss Functions](https://divine-benevolence.github.io/language-modelling/11_optimizers_and_loss_functions) · cross-entropy, preference losses, AdamW, Muon  
`12` [Mid-Training](https://divine-benevolence.github.io/language-modelling/12_mid_training) · long context, annealing, domain and reasoning mid-training  
`13` [Fine-Tuning & Adaptation](https://divine-benevolence.github.io/language-modelling/13_finetuning_and_adaptation) · SFT, chat templates, memory of full vs LoRA vs QLoRA  
`14` [PEFT: LoRA & Variants](https://divine-benevolence.github.io/language-modelling/14_peft_lora_and_variants) · LoRA maths and practice, QLoRA, DoRA  
`15` [Alignment: RLHF & Beyond](https://divine-benevolence.github.io/language-modelling/15_alignment_rlhf_and_beyond) · reward models, DPO, RL with verifiable rewards, GRPO

**Inference**

`16` [Inference & Sampling](https://divine-benevolence.github.io/language-modelling/16_inference_and_sampling) · prefill vs decode, sampling, speculative decoding  
`17` [KV Cache: Mechanics](https://divine-benevolence.github.io/language-modelling/17_kv_cache_mechanics) · shapes through generation, exact memory for real models  
`18` [KV Cache: Optimization](https://divine-benevolence.github.io/language-modelling/18_kv_cache_optimization) · PagedAttention, prefix caching, quantized caches, disaggregation

**Precision & Compression**

`19` [Data Types & Precision](https://divine-benevolence.github.io/language-modelling/19_data_types_and_precision) · FP32 to FP4, microscaling formats  
`20` [Quantization Fundamentals](https://divine-benevolence.github.io/language-modelling/20_quantization_fundamentals) · scales, zero points, granularity, outliers  
`21` [Quantization Techniques](https://divine-benevolence.github.io/language-modelling/21_quantization_techniques) · GPTQ, AWQ, SmoothQuant, rotations, QAT, native low-bit  
`22` [Choosing a Quantization](https://divine-benevolence.github.io/language-modelling/22_quantization_benchmarks) · quality vs bits, throughput, GGUF, a decision guide  
`23` [Distillation & QAD](https://divine-benevolence.github.io/language-modelling/23_knowledge_distillation) · logit, sequence and on-policy distillation

**Hardware & Systems**

`24` [GPU Architecture](https://divine-benevolence.github.io/language-modelling/24_gpu_architecture) · SMs, tensor cores, memory hierarchy, the roofline  
`25` [CUDA & Kernels](https://divine-benevolence.github.io/language-modelling/25_cuda_and_kernel_development) · CUDA, Triton, FlashAttention’s design, fusion  
`26` [Distributed Training](https://divine-benevolence.github.io/language-modelling/26_distributed_training) · collectives, FSDP, TP, PP, CP and EP, step by step  
`27` [ASICs & Accelerators](https://divine-benevolence.github.io/language-modelling/27_asics_and_accelerators) · TPUs, Trainium, wafer-scale and SRAM machines

**Ecosystem & Serving**

`28` [The Hugging Face Ecosystem](https://divine-benevolence.github.io/language-modelling/28_huggingface_ecosystem) · Hub, datasets, tokenizers, TRL  
`29` [transformers Internals](https://divine-benevolence.github.io/language-modelling/29_transformers_library) · configs, auto classes, attention backends, caches  
`30` [Evaluation & Benchmarks](https://divine-benevolence.github.io/language-modelling/30_evaluation_and_benchmarks) · 2026 benchmarks, contamination, agentic evals  
`31` [Serving & Deployment](https://divine-benevolence.github.io/language-modelling/31_serving_and_deployment) · vLLM, SGLang, TensorRT-LLM, llama.cpp; cost per token

**Scale & New Architectures**

`32` [Scaling Laws](https://divine-benevolence.github.io/language-modelling/32_scaling_laws) · Chinchilla and its refit, over-training  
`33` [Mixture of Experts](https://divine-benevolence.github.io/language-modelling/33_mixture_of_experts) · routing, balancing, expert parallelism  
`34` [SSMs & Hybrids](https://divine-benevolence.github.io/language-modelling/34_ssms_and_alternatives) · Mamba, the delta rule, the hybrid wave  
`↻` [Looped Transformers](https://divine-benevolence.github.io/language-modelling/looped_transformers) · depth without parameters; adaptive exits

**Reasoning, Retrieval & Agents**

`35` [Reasoning Models](https://divine-benevolence.github.io/language-modelling/35_reasoning_models) · RL-trained thinking, test-time compute  
`36` [Retrieval-Augmented Generation](https://divine-benevolence.github.io/language-modelling/36_rag) · hybrid search, reranking, long context vs retrieval  
`37` [Agents & Tool Use](https://divine-benevolence.github.io/language-modelling/37_agents_and_tool_use) · tool calling, MCP, coding and computer-use agents  
`38` [The Frontier](https://divine-benevolence.github.io/language-modelling/38_frontier) · where the field stands in late 2026

**Instruments**

`L` [The Lab Bench](https://divine-benevolence.github.io/language-modelling/labs) · 26 interactive labs: RoPE, attention masks, KV caches, GRPO, sampling, quantization

**Appendices**

`A` [History of Language Modelling](https://divine-benevolence.github.io/language-modelling/appendix_a_history) · from Shannon to 2026  
`B` [Tokenization Deep Dive](https://divine-benevolence.github.io/language-modelling/appendix_b_tokenization) · BPE, byte-level BPE, Unigram — with a trainer  
`C` [Model Config Reference](https://divine-benevolence.github.io/language-modelling/appendix_c_model_config) · every field of a modern config.json

</details>

---

<details>
<summary><kbd>VISION</kbd> &nbsp;·&nbsp; 46 chapters &nbsp;<a href="https://divine-benevolence.github.io/vision/">↗</a></summary>
<br>

Pixels to predictions — CV tasks, architectures, optimization, deployment

**Overview & Foundations**

`00` [Grand Overview](https://divine-benevolence.github.io/vision/00_grand_overview) · full CV landscape — tasks, history, benchmarks  
`01` [Image Fundamentals](https://divine-benevolence.github.io/vision/01_image_fundamentals) · images as tensors [B,C,H,W], color spaces, preprocessing

**Use Cases**

`02` [Image Classification](https://divine-benevolence.github.io/vision/02_image_classification) · softmax, zero-shot, ImageNet  
`03` [Object Detection](https://divine-benevolence.github.io/vision/03_object_detection) · two-stage vs one-stage, NMS deep dive, mAP  
`04` [Semantic Segmentation](https://divine-benevolence.github.io/vision/04_semantic_segmentation) · encoder-decoder, dilated convolutions, mIoU  
`05` [Instance Segmentation](https://divine-benevolence.github.io/vision/05_instance_segmentation) · Mask R-CNN, SAM, query-based methods  
`06` [Object Tracking](https://divine-benevolence.github.io/vision/06_object_tracking) · Kalman filter, Hungarian algorithm, SORT → ByteTrack  
`07` [Pose Estimation](https://divine-benevolence.github.io/vision/07_pose_estimation) · keypoints, heatmaps, PAF, top-down vs bottom-up  
`08` [Face Recognition](https://divine-benevolence.github.io/vision/08_face_recognition) · detection, alignment, ArcFace/CosFace/SphereFace  
`09` [Depth Estimation](https://divine-benevolence.github.io/vision/09_depth_estimation) · stereo, monocular depth, LiDAR fusion  
`10` [Optical Flow](https://divine-benevolence.github.io/vision/10_optical_flow) · Lucas-Kanade, FlowNet, RAFT  
`11` [Video Understanding](https://divine-benevolence.github.io/vision/11_video_understanding) · action recognition, 3D conv, temporal transformers  
`12` [3D Vision](https://divine-benevolence.github.io/vision/12_3d_vision) · point clouds, NeRF, 3D Gaussian splatting, SLAM  
`13` [Anomaly Detection](https://divine-benevolence.github.io/vision/13_anomaly_detection) · one-class learning, PatchCore, reconstruction-based  
`14` [OCR & Document Understanding](https://divine-benevolence.github.io/vision/14_ocr_and_document_understanding) · CRNN+CTC, end-to-end OCR, LayoutLM  
`15` [Medical Imaging](https://divine-benevolence.github.io/vision/15_medical_imaging) · segmentation, classification, domain challenges, MedSAM  
`16` [Multimodal Vision Tasks](https://divine-benevolence.github.io/vision/16_multimodal_vision_tasks) · VQA, captioning, visual grounding, text-to-image

**Architectures**

`17` [CNN Fundamentals](https://divine-benevolence.github.io/vision/17_cnn_fundamentals) · convolution math, receptive fields, depthwise convs  
`18` [Classification Architectures](https://divine-benevolence.github.io/vision/18_classification_architectures) · ResNet, MobileNet, EfficientNet, ViT, Swin, ConvNeXt  
`19` [Detection Architectures](https://divine-benevolence.github.io/vision/19_detection_architectures) · YOLO v1→v11, Faster R-CNN, DETR, RT-DETR  
`20` [Segmentation Architectures](https://divine-benevolence.github.io/vision/20_segmentation_architectures) · FCN, U-Net, DeepLab v3+, Mask2Former, SAM  
`21` [Pose Architectures](https://divine-benevolence.github.io/vision/21_pose_architectures) · HRNet, ViTPose, OpenPose, WholeBody  
`22` [Face Architectures](https://divine-benevolence.github.io/vision/22_face_architectures) · MTCNN, RetinaFace, MobileFaceNet, ArcFace  
`23` [Tracking Architectures](https://divine-benevolence.github.io/vision/23_tracking_architectures) · SORT, DeepSORT, ByteTrack, StrongSORT  
`24` [Vision Transformers](https://divine-benevolence.github.io/vision/24_vision_transformers) · ViT, DeiT, Swin, MAE, DINO, DINOv2  
`25` [Multimodal Architectures](https://divine-benevolence.github.io/vision/25_multimodal_architectures) · CLIP, BLIP-2, LLaVA, Grounding DINO, SAM 2

**Optimization**

`26` [Optimization Overview](https://divine-benevolence.github.io/vision/26_optimization_overview) · accuracy-speed-size triangle, profiling taxonomy  
`27` [Quantization](https://divine-benevolence.github.io/vision/27_quantization) · PTQ, QAT, INT8/FP8, mixed precision  
`28` [Pruning & Sparsification](https://divine-benevolence.github.io/vision/28_pruning_and_sparsification) · structured/unstructured, lottery ticket, ASP  
`29` [Knowledge Distillation](https://divine-benevolence.github.io/vision/29_knowledge_distillation) · feature mimicking, attention transfer  
`30` [Neural Architecture Search](https://divine-benevolence.github.io/vision/30_neural_architecture_search) · DARTS, Once-for-All, EfficientNet  
`31` [Efficient Inference](https://divine-benevolence.github.io/vision/31_efficient_inference) · ONNX, TensorRT, OpenVINO, TFLite, CoreML

**Data & Training**

`32` [Datasets](https://divine-benevolence.github.io/vision/32_datasets) · ImageNet, COCO, ADE20K, LFW, Kinetics, KITTI, MVTec  
`33` [Data Augmentation](https://divine-benevolence.github.io/vision/33_data_augmentation) · MixUp, CutMix, Mosaic, AutoAugment, Copy-Paste  
`34` [Training Recipes](https://divine-benevolence.github.io/vision/34_training_recipes) · loss functions, AdamW, LR schedules, EMA  
`35` [Self-Supervised Learning](https://divine-benevolence.github.io/vision/35_self_supervised_learning) · SimCLR, MoCo, BYOL, MAE, DINO

**Deployment & Ecosystem**

`36` [Deployment](https://divine-benevolence.github.io/vision/36_deployment) · ONNX export, Triton/TorchServe, edge (Jetson/mobile)  
`37` [Ecosystem & Libraries](https://divine-benevolence.github.io/vision/37_ecosystem_and_libraries) · timm, MMDetection, Detectron2, Ultralytics, Roboflow  
`38` [Evaluation & Benchmarks](https://divine-benevolence.github.io/vision/38_evaluation_and_benchmarks) · mAP computation, OKS, HOTA, FID, Rank-1

**Frontier**

`39` [Vision–Language Models](https://divine-benevolence.github.io/vision/39_vision_language_models) · CLIP ecosystem, GPT-4V, Gemini Vision  
`40` [Foundation Models](https://divine-benevolence.github.io/vision/40_foundation_models) · SAM, DINOv2, Florence-2, InternVL  
`41` [Generative Vision](https://divine-benevolence.github.io/vision/41_generative_vision) · GANs, VAEs, DDPM, Stable Diffusion, ControlNet  
`42` [The Frontier](https://divine-benevolence.github.io/vision/42_frontier) · world models, 3DGS, embodied AI, neuromorphic vision

**Appendices**

`A` [History of Computer Vision](https://divine-benevolence.github.io/vision/appendix_a_history) · Hubel & Wiesel → SAM 2  
`B` [Math Foundations](https://divine-benevolence.github.io/vision/appendix_b_math_foundations) · linear algebra, convolutions, Fourier, probability  
`C` [Glossary](https://divine-benevolence.github.io/vision/appendix_c_glossary) · every key term, acronym, and metric defined

</details>

---

<details>
<summary><kbd>NVIDIA</kbd> &nbsp;·&nbsp; 16 chapters &nbsp;<a href="https://divine-benevolence.github.io/nvidia/">↗</a></summary>
<br>

One chip, taken apart — from a single multiplier to a cabinet of 72 GPUs and its electricity bill

**The chip**

`01` [Why a GPU](https://divine-benevolence.github.io/nvidia/01_gpu_fundamentals) · many slow workers against one fast one, and the roofline  
`02` [Inside one SM](https://divine-benevolence.github.io/nvidia/02_gpu_microarchitecture) · warps, tensor cores, occupancy, five kinds of memory  
`03` [Ten years of chips](https://divine-benevolence.github.io/nvidia/08_gpu_generations) · Pascal to Rubin, one yardstick at a time

**The software**

`04` [Writing CUDA](https://divine-benevolence.github.io/nvidia/03_cuda_programming) · four listings that compile: kernels, tiles, streams, Python  
`05` [The library shelf](https://divine-benevolence.github.io/nvidia/04_nvidia_libraries) · cuBLAS, cuDNN, CCCL, NCCL, CUTLASS, and when to reach for each  
`06` [Making a model fast](https://divine-benevolence.github.io/nvidia/05_optimization_stack) · eight steps, cheapest first, from the profiler to a kernel  
`07` [Small numbers](https://divine-benevolence.github.io/nvidia/14_quantization) · FP32 to NVFP4, scales, outliers, ModelOpt

**Many chips as one**

`08` [Splitting the work](https://divine-benevolence.github.io/nvidia/07_parallelism) · data, tensor, pipeline and expert parallelism, ZeRO, ring all-reduce  
`09` [The wires between](https://divine-benevolence.github.io/nvidia/10_multi_gpu_interconnects) · NVLink, NVSwitch, PCIe, InfiniBand, Ethernet  
`10` [Grace and Vera](https://divine-benevolence.github.io/nvidia/09_nvidia_cpus) · the CPUs beside the GPU, and the coherent link that explains them  
`11` [The rack is the computer](https://divine-benevolence.github.io/nvidia/11_data_center_architectures) · NVL72, power, water, and what a hall needs

**The business**

`12` [NVIDIA’s own models](https://divine-benevolence.github.io/nvidia/06_nvidia_models) · Nemotron, NeMo, NIM, and why a chip maker gives models away  
`13` [What it costs](https://divine-benevolence.github.io/nvidia/12_gpu_economics) · rent or buy, utilisation, cost per million tokens  
`14` [The rivals](https://divine-benevolence.github.io/nvidia/13_asics_and_competitors) · TPU, Trainium, AMD, Groq, Cerebras, and the cost of leaving

**Appendices**

`A` [From a diner to data centres](https://divine-benevolence.github.io/nvidia/appendix_a_company_history) · thirty-three years in twelve moments  
`B` [What comes next](https://divine-benevolence.github.io/nvidia/appendix_b_future_roadmap) · Rubin Ultra, Feynman, and what has already slipped

</details>

---

<details>
<summary><kbd>INFERENCE</kbd> &nbsp;·&nbsp; 17 chapters &nbsp;<a href="https://divine-benevolence.github.io/inference/">↗</a></summary>
<br>

How a model answers — KV cache, batching, engines, compilers, chips and serving

**How an answer is made**

`01` [Seven floors](https://divine-benevolence.github.io/inference/01_grand_overview) · web request to multiplier, one floor at a time  
`02` [Prefill and decode](https://divine-benevolence.github.io/inference/prefill_and_decode) · why reading a prompt and writing an answer have different limits  
`03` [The KV cache](https://divine-benevolence.github.io/inference/kv_cache) · the model’s notes, PagedAttention, prefix caching  
`04` [Batching and scheduling](https://divine-benevolence.github.io/inference/batching) · static, continuous and chunked prefill, played out seat by seat  
`05` [Speculative decoding](https://divine-benevolence.github.io/inference/speculative_decoding) · draft models, acceptance, when it stops paying

**The software that makes it**

`06` [Inference engines](https://divine-benevolence.github.io/inference/03_inference_engines) · vLLM, SGLang, TensorRT-LLM, llama.cpp  
`07` [Runtimes and backends](https://divine-benevolence.github.io/inference/04_runtimes_and_backends) · ONNX Runtime, OpenVINO, ExecuTorch, CUDA, ROCm  
`08` [The compiler stack](https://divine-benevolence.github.io/inference/11_compiler_stack) · torch.compile, XLA, TVM, Triton, kernel fusion  
`09` [Model formats](https://divine-benevolence.github.io/inference/08_model_formats) · safetensors, GGUF, ONNX, .pte  
`10` [From quantized model to production](https://divine-benevolence.github.io/inference/06_quantization_to_deployment) · calibrate, check, package and serve a quantized model

**The chips underneath**

`11` [The hardware landscape](https://divine-benevolence.github.io/inference/05_hardware_landscape) · memory against bandwidth, from phones to wafer scale  
`12` [Edge and embedded](https://divine-benevolence.github.io/inference/10_edge_and_embedded) · LiteRT, ExecuTorch, NPUs, microcontrollers

**Serving it to people**

`13` [Serving and middleware](https://divine-benevolence.github.io/inference/09_serving_and_middleware) · KServe, llm-d, Dynamo, routing, autoscaling, queues  
`14` [Splitting prefill from decode](https://divine-benevolence.github.io/inference/disaggregated_serving) · separate pools, cache transfer, when to bother  
`15` [Measuring speed and cost](https://divine-benevolence.github.io/inference/measuring) · TTFT, TPOT, goodput, cost per million tokens  
`16` [The runbook](https://divine-benevolence.github.io/inference/12_practical_code_guide) · launch, settings and symptoms, in order  
`17` [Who builds what](https://divine-benevolence.github.io/inference/07_company_landscape) · which company works on which floor

</details>

---

<details>
<summary><kbd>AGENTS</kbd> &nbsp;·&nbsp; 14 chapters &nbsp;<a href="https://divine-benevolence.github.io/agents/">↗</a></summary>
<br>

Zero to agent developer — tools, memory, planning, multi-agent systems

**Foundation**

`01` [What Are Agents?](https://divine-benevolence.github.io/agents/01_what_are_agents) · definition, paradigm shift, when to use agents vs plain LLMs  
`02` [History & Evolution](https://divine-benevolence.github.io/agents/02_history_and_evolution) · ELIZA → expert systems → ReAct → autonomous agents  
`03` [Anatomy of an Agent](https://divine-benevolence.github.io/agents/03_anatomy_of_an_agent) · the 4 pillars: LLM brain, tools, memory, planning  
`04` [The Agent Loop](https://divine-benevolence.github.io/agents/04_the_agent_loop) · observe → think → act cycle, autonomous execution

**Core Capabilities**

`05` [Tools & Function Calling](https://divine-benevolence.github.io/agents/05_tools_and_function_calling) · function calling APIs, MCP protocol, custom tools  
`06` [Memory Systems](https://divine-benevolence.github.io/agents/06_memory_systems) · working memory, short/long-term, vector stores, RAG  
`07` [Planning & Reasoning](https://divine-benevolence.github.io/agents/07_planning_and_reasoning) · CoT, ReAct, Reflexion, task decomposition, self-correction

**Scaling Up**

`08` [Multi-Agent Systems](https://divine-benevolence.github.io/agents/08_multi_agent_systems) · communication patterns, supervisor & swarm architectures  
`09` [Agentic Frameworks & SDKs](https://divine-benevolence.github.io/agents/09_agentic_frameworks) · LangGraph, CrewAI, AutoGen, OpenAI Agents SDK

**Hands-On & Production**

`10` [Build Your First Agent](https://divine-benevolence.github.io/agents/10_build_your_first_agent) · research assistant with OpenAI SDK + LangGraph  
`11` [Agentic Design Patterns](https://divine-benevolence.github.io/agents/11_agentic_design_patterns) · router, orchestrator-worker, evaluator-optimizer, HITL  
`12` [Deployment & Production](https://divine-benevolence.github.io/agents/12_deployment_and_production) · observability, cost management, safety guardrails  
`13` [Open Source Landscape](https://divine-benevolence.github.io/agents/13_open_source_landscape) · 30+ curated projects: frameworks, apps, benchmarks, infra  
`14` [Career Guide](https://divine-benevolence.github.io/agents/14_career_guide) · skills roadmap, portfolio projects, interview topics

</details>

---

<details>
<summary><kbd>CHIPS</kbd> &nbsp;·&nbsp; 46 chapters &nbsp;<a href="https://divine-benevolence.github.io/chips/">↗</a></summary>
<br>

From sand to supercomputers — the silicon behind every optimization decision

**Foundations — What Is a Chip?**

`01` [What Is a Chip?](https://divine-benevolence.github.io/chips/01_what_is_a_chip) · sand → silicon → transistors, the MOSFET, Moore’s Law  
`02` [Transistors to Logic](https://divine-benevolence.github.io/chips/02_transistors_to_logic) · Boolean algebra, gates, flip-flops, the ALU  
`03` [Number Representation](https://divine-benevolence.github.io/chips/03_number_representation) · two’s complement, fixed vs floating point, IEEE-754  
`04` [Anatomy of a Processor](https://divine-benevolence.github.io/chips/04_anatomy_of_a_processor) · von Neumann vs Harvard, datapath, the clock, pipelining  
`05` [Instruction Sets](https://divine-benevolence.github.io/chips/05_instruction_sets) · ISA vs microarchitecture, RISC vs CISC, x86/ARM/RISC-V  
`06` [Languages & Nomenclature](https://divine-benevolence.github.io/chips/06_languages_and_nomenclature) · firmware, microcode, Verilog/VHDL, HLS, CUDA, Triton  
`07` [Types of Chips — Taxonomy](https://divine-benevolence.github.io/chips/07_types_of_chips_taxonomy) · CPU/GPU/TPU/NPU/DSP/ISP/FPGA/ASIC/SoC in one map

**Parallelism, Memory & Movement**

`08` [Parallel Processing](https://divine-benevolence.github.io/chips/08_parallel_processing) · ILP, SIMD/SIMT, multicore, Flynn, Amdahl vs Gustafson  
`09` [Memory Types](https://divine-benevolence.github.io/chips/09_memory_types) · registers, SRAM, DRAM, DDR/GDDR/HBM — latency & bandwidth  
`10` [Memory Management](https://divine-benevolence.github.io/chips/10_memory_management) · virtual memory, MMU/TLB, cache coherence, NUMA  
`11` [Memory Wall & Bandwidth](https://divine-benevolence.github.io/chips/11_memory_wall_and_bandwidth) · roofline, arithmetic intensity — why bandwidth bounds ML  
`12` [Buses & Interconnects](https://divine-benevolence.github.io/chips/12_buses_and_interconnects) · NoC, AXI, PCIe, CXL, NVLink, UALink — topologies  
`13` [Reliability & Fault Tolerance](https://divine-benevolence.github.io/chips/13_reliability_and_fault_tolerance) · ECC, RAS, soft errors, silent data corruption

**The Chips Themselves**

`14` [CPUs](https://divine-benevolence.github.io/chips/14_cpus) · out-of-order superscalar cores, branch prediction, caches  
`15` [GPUs](https://divine-benevolence.github.io/chips/15_gpus) · SIMT, SMs, warps, tensor cores — why GPUs won ML  
`16` [TPUs & Systolic Arrays](https://divine-benevolence.github.io/chips/16_tpus_and_systolic_arrays) · systolic arrays, matrix units, TPU v1 → Trillium  
`17` [NPUs & Edge AI](https://divine-benevolence.github.io/chips/17_npus_and_edge_ai) · Apple Neural Engine, Qualcomm Hexagon, Renesas DRP-AI  
`18` [DSPs](https://divine-benevolence.github.io/chips/18_dsps) · MAC units, VLIW, signal-processing pipelines  
`19` [ISPs](https://divine-benevolence.github.io/chips/19_isps) · image signal processors and the camera pipeline  
`20` [FPGAs](https://divine-benevolence.github.io/chips/20_fpgas) · LUTs, reconfigurable fabric, AI on FPGA  
`21` [ASICs](https://divine-benevolence.github.io/chips/21_asics) · the FPGA→ASIC spectrum, NRE, the AI-ASIC boom  
`22` [SoCs](https://divine-benevolence.github.io/chips/22_socs) · integration, chiplets, heterogeneous compute, Apple M-series

**Datatypes**

`23` [Number Formats Deep Dive](https://divine-benevolence.github.io/chips/23_number_formats_deep_dive) · FP32→FP4, INT8→INT1, microscaling (MXFP, NVFP4)  
`24` [Datatypes & Silicon](https://divine-benevolence.github.io/chips/24_datatypes_and_silicon) · how a format reshapes the multiplier and tensor core

**Optimization — Hardware View**

`25` [Quantization — Hardware View](https://divine-benevolence.github.io/chips/25_quantization_hardware_view) · how low precision saves area, power and bandwidth  
`26` [Sparsity — Hardware View](https://divine-benevolence.github.io/chips/26_sparsity_hardware_view) · structured 2:4 sparsity, sparse tensor cores, real limits

**From Hardware to Usage**

`27` [Why GPUs Won AI](https://divine-benevolence.github.io/chips/27_why_gpus_won_ai) · GPU parallelism mapped onto neural-net math  
`28` [Multi-GPU & Distributed Training](https://divine-benevolence.github.io/chips/28_multi_gpu_and_distributed_training) · DP/TP/PP/EP, FSDP, ZeRO — why 70B won’t fit on one GPU  
`29` [Memory Hierarchy in Action](https://divine-benevolence.github.io/chips/29_memory_hierarchy_in_action) · how memory limits drive KV-cache, batching, offloading  
`30` [Datatypes Drive Optimization](https://divine-benevolence.github.io/chips/30_datatypes_drive_optimization_choices) · when INT8, when FP8, when 2:4 sparsity

**Design, Verification & Test**

`31` [Chip Design Flow](https://divine-benevolence.github.io/chips/31_chip_design_flow) · spec → RTL → synthesis → place & route → tapeout  
`32` [Verification & Validation](https://divine-benevolence.github.io/chips/32_chip_verification_and_validation) · simulation, UVM, formal, coverage, DFT, post-silicon

**The Industry**

`33` [Design-Paradigm Wars](https://divine-benevolence.github.io/chips/33_design_paradigm_wars) · NVIDIA vs AMD vs Intel vs ARM — how the lead changed hands  
`34` [Generational Improvements](https://divine-benevolence.github.io/chips/34_generational_improvements) · process nodes, bandwidth growth, tabulated family histories  
`35` [Where the Industry Is Headed](https://divine-benevolence.github.io/chips/35_where_the_industry_is_headed) · chiplets, 3D stacking, CXL, co-packaged optics, post-Moore

**Appendices**

`A` [How Chips Are Made](https://divine-benevolence.github.io/chips/appendix_a_how_chips_are_made) · wafer → fab → EUV → etch → packaging → test, yield & binning  
`B` [Foundry Ecosystem](https://divine-benevolence.github.io/chips/appendix_b_foundry_ecosystem) · TSMC/Samsung/Intel, the fabless model, EDA tools, IP cores  
`C` [Photonics](https://divine-benevolence.github.io/chips/appendix_c_photonics) · silicon photonics, co-packaged optics, optical compute  
`D` [Power & Thermals](https://divine-benevolence.github.io/chips/appendix_d_power_and_thermals) · power delivery, DVFS, cooling, performance-per-watt  
`E` [Packaging & Integration](https://divine-benevolence.github.io/chips/appendix_e_packaging) · 2.5D/3D, CoWoS, interposers, HBM stacking, chiplets/UCIe  
`F` [Glossary](https://divine-benevolence.github.io/chips/appendix_f_glossary) · every acronym and term in one place  
`G` [Resources](https://divine-benevolence.github.io/chips/appendix_g_resources) · books, courses, channels, blogs, papers, podcasts  
`H` [The Life of a Running Computer](https://divine-benevolence.github.io/chips/appendix_h_how_a_computer_runs) · power-on, interrupts, the scheduler, what “idle” really is  
`I` [Caches & the Memory Zoo](https://divine-benevolence.github.io/chips/appendix_i_memory_and_caches) · L1–L3, SRAM, DRAM, HBM, NAND, MRAM — where every bit lives and why

**Interactive**

`MAP` [Accelerator Atlas](https://divine-benevolence.github.io/chips/atlas) · 26 accelerators on one roofline chart: bandwidth against throughput  
`LAB` [Interactive Labs](https://divine-benevolence.github.io/chips/labs) · nine instruments: roofline, bit explorer, will-it-fit, systolic array

</details>

---

<details>
<summary><kbd>SOFTWARE ENGINEERING</kbd> &nbsp;·&nbsp; 24 chapters &nbsp;<a href="https://divine-benevolence.github.io/software/">↗</a></summary>
<br>

Nine lines that work, and the sixteen things that let other people rely on them, from Git to working with coding agents

**Keep it**

`01` [Remember every version](https://divine-benevolence.github.io/software/02_version_control_with_git) · snapshots, branches, and getting out of trouble  
`02` [Pin what it leans on](https://divine-benevolence.github.io/software/09_dependency_and_package_management) · environments, lock files, and why install is a puzzle  
`03` [Ship it in a box](https://divine-benevolence.github.io/software/11_containerization_and_reproducibility) · images, layers, seeds, and getting the same result twice  
`04` [Take the settings out](https://divine-benevolence.github.io/software/12_configuration_management) · what belongs outside the code, and who has the last word

**Trust it**

`05` [Code people can read](https://divine-benevolence.github.io/software/03_code_quality_and_style) · names, short functions, types, and letting a formatter argue  
`06` [Tests that catch things](https://divine-benevolence.github.io/software/04_testing_for_ml_software) · tests that notice, saboteurs, and testing a model  
`07` [When it breaks](https://divine-benevolence.github.io/software/14_error_handling_and_debugging) · failing loudly, trying again politely, and finding the cause  
`08` [Let a machine check](https://divine-benevolence.github.io/software/10_build_systems_and_automation) · hooks, pipelines and releases nobody has to remember  
`09` [Lock the workshop](https://divine-benevolence.github.io/software/18_security_best_practices) · keys, poisoned packages, and data that turns into commands

**Shape it**

`10` [Functions and objects](https://divine-benevolence.github.io/software/06_oop_and_functional_design) · a core that thinks, a shell that talks  
`11` [Patterns worth knowing](https://divine-benevolence.github.io/software/05_design_patterns) · start from what hurts, not from the catalogue  
`12` [Where the walls go](https://divine-benevolence.github.io/software/16_software_architecture) · dependencies that point one way, and when to split  
`13` [Doors for others](https://divine-benevolence.github.io/software/07_api_design_and_rest) · promises, status codes, and asking twice safely  
`14` [Write it down](https://divine-benevolence.github.io/software/08_documentation) · four kinds of page, and decisions worth writing down

**Run it**

`15` [See inside](https://divine-benevolence.github.io/software/13_logging_monitoring_and_observability) · metrics, traces, logs, and a budget for failure  
`16` [Make it faster](https://divine-benevolence.github.io/software/17_performance_and_profiling) · measure first, then change one thing  
`17` [Look after the data](https://divine-benevolence.github.io/software/19_data_engineering_basics) · raw, checked, ready, and rules at the door  
`18` [A model in production](https://divine-benevolence.github.io/software/20_ml_system_design) · registries, canaries, drift, and beginning without a model

**Work together**

`19` [Plan less at once](https://divine-benevolence.github.io/software/01_software_development_lifecycle) · smaller pieces, fewer at once, honest estimates  
`20` [A second pair of eyes](https://divine-benevolence.github.io/software/15_code_review_and_collaboration) · what a machine checks and what a person checks  
`21` [Working with coding agents](https://divine-benevolence.github.io/software/coding_agents) · clear orders, small steps, short leash

**Cookbooks**

`A` [Package commands](https://divine-benevolence.github.io/software/appendix_a_package_management) · uv, pip, conda, Poetry and npm side by side  
`B` [Shell and SSH](https://divine-benevolence.github.io/software/appendix_b_unix_and_shell) · pipes, scripts that stop, SSH and clusters  
`C` [The editor](https://divine-benevolence.github.io/software/appendix_c_vscode_setup) · the few settings and shortcuts that pay

</details>

---

<details>
<summary><kbd>DESIGN PATTERNS</kbd> &nbsp;·&nbsp; 42 chapters &nbsp;<a href="https://divine-benevolence.github.io/design-patterns/">↗</a></summary>
<br>

GoF to agentic AI — design patterns for Python, ML and production systems

**Foundations**

`01` [Introduction to Design Patterns](https://divine-benevolence.github.io/design-patterns/01_introduction) · GoF history, the creational/structural/behavioral taxonomy  
`02` [SOLID Principles in Python](https://divine-benevolence.github.io/design-patterns/02_solid_principles) · all five, with dataset, model-head and trainer examples  
`03` [Python Idioms & Protocols](https://divine-benevolence.github.io/design-patterns/03_python_idioms) · context managers, descriptors, ABCs, Protocol, dataclasses

**Creational Patterns**

`04` [Factory & Abstract Factory](https://divine-benevolence.github.io/design-patterns/04_factory) · model, loss, dataset and transform factories from config  
`05` [Builder Pattern](https://divine-benevolence.github.io/design-patterns/05_builder) · pipeline and config builders without telescoping constructors  
`06` [Singleton, Borg & Registry](https://divine-benevolence.github.io/design-patterns/06_registry) · config and model registries, plugin systems, safe global state  
`07` [Prototype & Object Pool](https://divine-benevolence.github.io/design-patterns/07_prototype) · model cloning, GPU memory pools, tensor buffer reuse  
`08` [Dependency Injection](https://divine-benevolence.github.io/design-patterns/08_dependency_injection) · inversion of control, interface-based design, testability

**Structural Patterns**

`09` [Composite & Module Hierarchy](https://divine-benevolence.github.io/design-patterns/09_composite) · nn.Module as a composite tree, recursive forward()  
`10` [Adapter & Bridge](https://divine-benevolence.github.io/design-patterns/10_adapter_bridge) · HuggingFace ↔ PyTorch bridges, data format adapters  
`11` [Decorator & Wrapper](https://divine-benevolence.github.io/design-patterns/11_decorator) · augmentation wrappers, timing, caching, instrumentation  
`12` [Facade & Service Layer](https://divine-benevolence.github.io/design-patterns/12_facade) · Trainer, Pipeline — unified APIs that hide complexity  
`13` [Proxy & Lazy Loading](https://divine-benevolence.github.io/design-patterns/13_proxy) · remote model proxies, lazy tensor loading, test mocks  
`14` [Flyweight & Parameter Sharing](https://divine-benevolence.github.io/design-patterns/14_flyweight) · shared embeddings, weight tying, cross-layer sharing

**Behavioral Patterns**

`15` [Strategy Pattern](https://divine-benevolence.github.io/design-patterns/15_strategy) · interchangeable losses, optimizers, samplers, augmentation policies  
`16` [Observer, Callback & Event System](https://divine-benevolence.github.io/design-patterns/16_observer) · training callbacks, PyTorch hooks, W&B integration  
`17` [Template Method & Training Loop](https://divine-benevolence.github.io/design-patterns/17_template_method) · skeleton algorithms, Lightning’s training_step  
`18` [Chain of Responsibility & Transform Pipelines](https://divine-benevolence.github.io/design-patterns/18_chain) · transforms.Compose, middleware stacks, filter pipelines  
`19` [Command & Job Scheduler](https://divine-benevolence.github.io/design-patterns/19_command) · experiment queuing, reproducible job dispatch  
`20` [State Machine & Lifecycle](https://divine-benevolence.github.io/design-patterns/20_state) · init → training → eval → serving, agent state management  
`21` [Iterator, Generator & Lazy Datasets](https://divine-benevolence.github.io/design-patterns/21_iterator) · DataLoader internals, IterableDataset, WebDataset  
`22` [Visitor & Graph Traversal](https://divine-benevolence.github.io/design-patterns/22_visitor) · FLOPs counting, ONNX export, pruning masks, .apply()

**PyTorch Design Patterns**

`23` [nn.Module Composition Patterns](https://divine-benevolence.github.io/design-patterns/23_module_composition) · Sequential, ModuleList, ModuleDict, skip connections  
`24` [Hook Pattern](https://divine-benevolence.github.io/design-patterns/24_hooks) · forward/backward hooks, activation extraction, Grad-CAM internals  
`25` [Custom Training Components](https://divine-benevolence.github.io/design-patterns/25_custom_components) · custom losses, optimizers, schedulers, samplers, collate fns  
`26` [Checkpoint & Serialization](https://divine-benevolence.github.io/design-patterns/26_checkpoint) · state_dict, safetensors, resumable & distributed checkpointing  
`27` [Distributed & Parallel Patterns](https://divine-benevolence.github.io/design-patterns/27_distributed) · DDP, FSDP, pipeline & tensor parallelism, ZeRO stages

**ML Pipeline & MLOps Patterns**

`28` [Data Pipeline & DAG Patterns](https://divine-benevolence.github.io/design-patterns/28_data_pipeline) · Kedro, Airflow, Prefect, Metaflow, lineage, DVC  
`29` [Configuration Management Pattern](https://divine-benevolence.github.io/design-patterns/29_configuration) · Hydra, OmegaConf, structured configs, feature flags  
`30` [Experiment Tracking & Reproducibility](https://divine-benevolence.github.io/design-patterns/30_experiment_tracking) · MLflow, W&B, artifact versioning, determinism  
`31` [Model Serving Patterns](https://divine-benevolence.github.io/design-patterns/31_serving) · REST/gRPC, shadow deployment, A/B testing, canary releases  
`32` [Resilience Patterns for ML](https://divine-benevolence.github.io/design-patterns/32_resilience) · circuit breaker, bulkhead, retry with backoff, fallback models

**Agentic & LLM Design Patterns**

`33` [ReAct & Chain-of-Thought](https://divine-benevolence.github.io/design-patterns/33_react) · observe-think-act, scratchpad reasoning, self-correction  
`34` [Router & Dispatcher Pattern](https://divine-benevolence.github.io/design-patterns/34_router) · LLM routing, multi-model switching, intent classification  
`35` [Orchestrator-Worker Pattern](https://divine-benevolence.github.io/design-patterns/35_orchestrator_worker) · task delegation, parallel sub-agents, result aggregation  
`36` [Evaluator-Optimizer Pattern](https://divine-benevolence.github.io/design-patterns/36_evaluator_optimizer) · self-reflection loops, auto-refinement, process reward models  
`37` [RAG & Retrieval Patterns](https://divine-benevolence.github.io/design-patterns/37_rag) · dense/hybrid retrieval, reranking, context compression, self-RAG  
`38` [Multi-Agent Communication](https://divine-benevolence.github.io/design-patterns/38_multi_agent) · message passing, blackboard, publish-subscribe, agent handoffs  
`39` [Memory & Context Management](https://divine-benevolence.github.io/design-patterns/39_memory) · episodic & semantic memory, KV-cache eviction strategies

**Appendices**

`A` [Pattern Quick Reference](https://divine-benevolence.github.io/design-patterns/appendix_a_quick_reference) · all 39 patterns on one page — intent, participants, use case  
`B` [Anti-Patterns in ML](https://divine-benevolence.github.io/design-patterns/appendix_b_antipatterns) · god module, spaghetti training loop, data leakage — and the refactor  
`C` [Glossary](https://divine-benevolence.github.io/design-patterns/appendix_c_glossary) · every pattern term from Abstract Factory to ZeRO

</details>

---

<details>
<summary><kbd>PYTORCH ESSENTIALS</kbd> &nbsp;·&nbsp; 20 chapters &nbsp;<a href="https://divine-benevolence.github.io/pytorch-essentials/">↗</a></summary>
<br>

Tensors to multi-GPU — code-first PyTorch, minimal prose

**Foundations**

`01` [Tensors](https://divine-benevolence.github.io/pytorch-essentials/01_tensors) · dtypes, views vs copies, memory layout, strides, broadcasting  
`02` [Autograd](https://divine-benevolence.github.io/pytorch-essentials/02_autograd) · the graph, .backward(), custom autograd functions, checkpointing  
`03` [nn.Module & Building Blocks](https://divine-benevolence.github.io/pytorch-essentials/03_nn_module) · module anatomy, parameter registration, hooks, state_dict  
`04` [Data Loading & Preprocessing](https://divine-benevolence.github.io/pytorch-essentials/04_data_loading) · Dataset, DataLoader, samplers, prefetching, streaming  
`05` [Training Loop Anatomy](https://divine-benevolence.github.io/pytorch-essentials/05_training_loop) · the canonical loop, clipping, accumulation, early stopping  
`06` [Optimizers & Schedulers](https://divine-benevolence.github.io/pytorch-essentials/06_optimizers_schedulers) · SGD, Adam, AdamW, LAMB, warmup, cosine decay  
`07` [Loss Functions](https://divine-benevolence.github.io/pytorch-essentials/07_loss_functions) · cross-entropy, focal, contrastive, numerical stability

**Architecture Patterns**

`08` [CNNs in PyTorch](https://divine-benevolence.github.io/pytorch-essentials/08_cnns) · Conv2d internals, receptive fields, residual blocks  
`09` [RNNs, LSTMs & Sequence Models](https://divine-benevolence.github.io/pytorch-essentials/09_rnns_lstms) · packed sequences, bidirectional, when to use vs transformers  
`10` [Transformers from Scratch](https://divine-benevolence.github.io/pytorch-essentials/10_transformers) · self-attention, multi-head, nn.Transformer vs custom  
`11` [Transfer Learning & Pretrained Models](https://divine-benevolence.github.io/pytorch-essentials/11_transfer_learning) · feature extraction, freezing layers, domain adaptation

**Performance & Optimization**

`12` [Mixed Precision & AMP](https://divine-benevolence.github.io/pytorch-essentials/12_mixed_precision) · torch.amp, GradScaler, BF16 vs FP16, loss scaling  
`13` [Memory Management & Profiling](https://divine-benevolence.github.io/pytorch-essentials/13_memory_profiling) · the profiler, bottleneck analysis, activation checkpointing  
`14` [Custom CUDA Extensions](https://divine-benevolence.github.io/pytorch-essentials/14_cuda_extensions) · C++/CUDA extensions, Triton kernels, fused operations  
`15` [TorchScript & torch.compile](https://divine-benevolence.github.io/pytorch-essentials/15_torch_compile) · tracing vs scripting, graph breaks, dynamic shapes, AOTAutograd

**Scaling**

`16` [Multi-GPU Training & Inference](https://divine-benevolence.github.io/pytorch-essentials/16_multi_gpu) · DDP, FSDP, tensor/pipeline parallelism, DeepSpeed, multi-node

**Engineering**

`17` [Debugging & Reproducibility](https://divine-benevolence.github.io/pytorch-essentials/17_debugging) · deterministic mode, anomaly detection, common NaN sources  
`18` [Production Deployment](https://divine-benevolence.github.io/pytorch-essentials/18_deployment) · TorchServe, ONNX export, torch.export, mobile/edge

**Appendices**

`A` [PyTorch Internals](https://divine-benevolence.github.io/pytorch-essentials/appendix_a_internals) · dispatcher, TensorImpl, ATen, C10, operator registration  
`B` [Common Pitfalls](https://divine-benevolence.github.io/pytorch-essentials/appendix_b_pitfalls) · the 30 most common PyTorch bugs and how to avoid them

</details>

---

<details>
<summary><kbd>MODELS</kbd> &nbsp;·&nbsp; 15 chapters &nbsp;<a href="https://divine-benevolence.github.io/models/">↗</a></summary>
<br>

Fifty-eight open models taken apart and weighed — which parts they are made of, and who borrowed what from whom

**Reading the instructions**

`01` [What is in the box](https://divine-benevolence.github.io/models/00_whats_in_the_box) · reading a config, and where the parameters are  
`02` [Attention](https://divine-benevolence.github.io/models/attention_parts) · GQA, MLA, windows, sparse and linear attention, and the memory they need  
`03` [Experts](https://divine-benevolence.github.io/models/expert_parts) · mixture of experts: total against active, shared experts, balancing  
`04` [The frame](https://divine-benevolence.github.io/models/frame_parts) · residual lanes, rotary positions, normalisation, gates

**The kits**

`05` [Llama and Muse](https://divine-benevolence.github.io/models/02_Llama) · the frame everyone copied, Llama 4, and Meta’s new Muse  
`06` [Qwen](https://divine-benevolence.github.io/models/01_Qwen) · Qwen2 to Qwen4: hybrids, sparse attention, a 20-billion lookup table  
`07` [Gemma](https://divine-benevolence.github.io/models/04_Gemma) · near-sighted layers, per-layer embeddings, phones  
`08` [DeepSeek](https://divine-benevolence.github.io/models/03_DeepSeek) · folded notes, small experts, the scout, and V4’s fresh start  
`09` [Mistral](https://divine-benevolence.github.io/models/05_Mistral) · sliding windows, Mixtral, Small 4, Large 4  
`10` [Small kits](https://divine-benevolence.github.io/models/06_small_kits) · Phi, SmolLM3, LFM3, and what fits in your memory  
`11` [The rest of the shelf](https://divine-benevolence.github.io/models/rest_of_the_shelf) · gpt-oss, Kimi, MiniMax, GLM, MiMo, Step, Hy, Inkling

**Kits that see and move**

`12` [Vision transformers](https://divine-benevolence.github.io/models/08_ViT) · ViT, MAE, DINOv3, SigLIP 2, V-JEPA  
`13` [Giving language eyes](https://divine-benevolence.github.io/models/vision_language) · adapters, early fusion, and what a picture costs in tokens  
`14` [Alpamayo and robots](https://divine-benevolence.github.io/models/07_Alpamayo) · cars and robot arms: reasoning plus an action expert

**Other box shapes**

`15` [Beyond the transformer](https://divine-benevolence.github.io/models/beyond_the_transformer) · Mamba, RWKV, DeltaNet, diffusion, and why mixtures won for now

</details>

---

<details>
<summary><kbd>CODE</kbd> &nbsp;·&nbsp; 59 chapters &nbsp;<a href="https://divine-benevolence.github.io/code/">↗</a></summary>
<br>

The interview guide — coding patterns, system design, ML coding and the big-tech loops, every pattern as a live trace

**Orientation**

`00` [The Interview Map](https://divine-benevolence.github.io/code/00_the_interview_map) · the loop at big tech, what each round scores, how to use this guide  
`01` [The Problem-Solving Loop](https://divine-benevolence.github.io/code/01_the_problem_solving_loop) · clarify, examples, brute force, optimise, code, test — out loud

**Coding Patterns**

`02` [Python for Interviews](https://divine-benevolence.github.io/code/02_python_for_interviews) · collections, heapq, bisect, itertools, the costs hiding in one-liners  
`03` [Arrays, Hashing & Prefix Sums](https://divine-benevolence.github.io/code/03_arrays_hashing_prefix_sums) · complements, frequency maps, prefix sums with a hash map  
`04` [Two Pointers](https://divine-benevolence.github.io/code/04_two_pointers) · opposite ends, fast/slow, three-way partition, trapping rain water  
`05` [Sliding Window](https://divine-benevolence.github.io/code/05_sliding_window) · fixed and variable windows, the monotonic-deque maximum  
`06` [Binary Search & Bisection](https://divine-benevolence.github.io/code/06_binary_search) · invariants, lower_bound, rotated arrays, bisecting the answer  
`07` [Stacks & Monotonic Structures](https://divine-benevolence.github.io/code/07_stacks_and_monotonic) · parentheses, next greater element, largest rectangle  
`08` [Linked Lists](https://divine-benevolence.github.io/code/08_linked_lists) · dummy heads, reversal, Floyd’s cycle detection, merging  
`09` [Heaps & Top-K](https://divine-benevolence.github.io/code/09_heaps_and_top_k) · sift up and down, size-k heaps, k-way merge, two heaps for a median  
`10` [Intervals & Sweep Line](https://divine-benevolence.github.io/code/10_intervals_and_sweep) · merge, insert, meeting rooms, events on a line  
`11` [Trees & BSTs](https://divine-benevolence.github.io/code/11_trees) · traversals, recursion that returns two things, BST invariants, LCA  
`12` [Graphs: BFS, DFS & Topological Sort](https://divine-benevolence.github.io/code/12_graphs_traversal) · grids as graphs, multi-source BFS, Kahn’s algorithm, cycles  
`13` [Shortest Paths, MST & Union-Find](https://divine-benevolence.github.io/code/13_shortest_paths_and_union_find) · Dijkstra, 0-1 BFS, Bellman-Ford, Kruskal, DSU  
`14` [Backtracking](https://divine-benevolence.github.io/code/14_backtracking) · choose, explore, un-choose; subsets, permutations, N-Queens, pruning  
`15` [DP I: Foundations, 1D & 2D](https://divine-benevolence.github.io/code/15_dp_foundations) · states and transitions, memo to table, edit distance, LIS  
`16` [DP II: The Knapsack Family](https://divine-benevolence.github.io/code/16_dp_knapsack) · 0/1, unbounded, coin change, subset sum — and loop order  
`17` [DP III: Intervals, Bitmasks, Trees & States](https://divine-benevolence.github.io/code/17_dp_advanced) · interval DP, bitmask DP, DP on trees, state machines  
`18` [Greedy & Exchange Arguments](https://divine-benevolence.github.io/code/18_greedy) · earliest finish, jump game, gas station, proving greedy right  
`19` [Tries & String Algorithms](https://divine-benevolence.github.io/code/19_tries_and_strings) · tries, KMP, rolling hashes, palindromes  
`20` [Bits, Math & Randomness](https://divine-benevolence.github.io/code/20_bits_math_randomness) · bit tricks, primes, gcd, fast power, reservoir sampling  
`21` [Range Queries: Fenwick & Segment Trees](https://divine-benevolence.github.io/code/21_range_queries) · prefix sums that update, segment trees, sparse tables

**Design in Code**

`22` [Design-a-Data-Structure](https://divine-benevolence.github.io/code/22_design_a_data_structure) · LRU and LFU caches, min stack, randomized set, time-keyed store  
`23` [Object-Oriented & Low-Level Design](https://divine-benevolence.github.io/code/23_object_oriented_design) · parking lot, elevator, rate limiter class — entities, APIs, extension  
`24` [Concurrency in Interviews](https://divine-benevolence.github.io/code/24_concurrency) · races, locks, producer-consumer, thread-safe caches, asyncio

**System Design**

`25` [The System Design Framework](https://divine-benevolence.github.io/code/25_system_design_framework) · requirements, API, data model, high level, deep dives, trade-offs  
`26` [Back-of-the-Envelope Estimation](https://divine-benevolence.github.io/code/26_back_of_the_envelope) · QPS, storage, bandwidth and the latency numbers to know  
`27` [Load Balancing, Caching & CDNs](https://divine-benevolence.github.io/code/27_caching_and_load_balancing) · L4 vs L7, consistent hashing, cache patterns and invalidation  
`28` [Storage, Replication & Sharding](https://divine-benevolence.github.io/code/28_data_storage_and_sharding) · SQL vs NoSQL, indexes, leaders and quorums, partitioning  
`29` [Queues, Streams & Rate Limiting](https://divine-benevolence.github.io/code/29_async_queues_and_rate_limits) · queues vs logs, delivery guarantees, token and leaky buckets  
`30` [Reliability, Consensus & Observability](https://divine-benevolence.github.io/code/30_reliability_and_consistency) · CAP and PACELC, Raft, retries with jitter, SLOs  
`31` [The Classic Designs Casebook](https://divine-benevolence.github.io/code/31_classic_designs) · URL shortener, news feed, chat, rate limiter, search autocomplete  
`32` [ML System Design](https://divine-benevolence.github.io/code/32_ml_system_design) · recommendation, ranking, fraud — data, features, training, serving, monitoring  
`33` [LLM & GenAI System Design](https://divine-benevolence.github.io/code/33_llm_system_design) · RAG, serving with continuous batching, KV caches, guardrails, evals

**ML Coding**

`34` [Classic ML from Scratch](https://divine-benevolence.github.io/code/34_classic_ml_from_scratch) · linear and logistic regression, k-means, kNN, a decision stump  
`35` [Neural Nets from Scratch](https://divine-benevolence.github.io/code/35_neural_nets_from_scratch) · an MLP with backprop in NumPy, softmax-cross-entropy, conv2d  
`36` [Transformers from Scratch](https://divine-benevolence.github.io/code/36_transformers_from_scratch) · attention, masks, multi-head, a KV cache, sampling  
`37` [Vision & Detection Coding](https://divine-benevolence.github.io/code/37_vision_coding) · IoU, NMS, anchors, mAP, image ops without OpenCV  
`38` [Numerical & Performance Coding](https://divine-benevolence.github.io/code/38_numerical_and_performance) · stable softmax, online softmax, vectorizing loops, matmul tiling

**The Toolbox**

`T1` [NumPy](https://divine-benevolence.github.io/code/toolbox/numpy) · array ops, broadcasting, indexing, memory layout, linear algebra  
`T2` [OpenCV](https://divine-benevolence.github.io/code/toolbox/opencv) · image I/O, color spaces, transforms, video, contours, DNN module  
`T3` [Matplotlib](https://divine-benevolence.github.io/code/toolbox/matplotlib) · figures, subplots, image display, annotations, styling  
`T4` [tqdm](https://divine-benevolence.github.io/code/toolbox/tqdm) · progress bars, nested loops, pandas integration  
`T5` [TorchVision](https://divine-benevolence.github.io/code/toolbox/torchvision) · transforms v2, datasets, pretrained models, detection  
`T6` [TorchAO](https://divine-benevolence.github.io/code/toolbox/torchao) · quantization, sparsity, int8/int4, autoquant, kernel fusion  
`T7` [TorchMetrics](https://divine-benevolence.github.io/code/toolbox/torchmetrics) · classification, detection, segmentation metrics, DDP  
`T8` [Weights & Biases](https://divine-benevolence.github.io/code/toolbox/wandb) · logging, sweeps, artifacts, tables, model registry, reports  
`T9` [MLflow](https://divine-benevolence.github.io/code/toolbox/mlflow) · tracking, model registry, serving, projects, recipes  
`T10` [Ultralytics](https://divine-benevolence.github.io/code/toolbox/ultralytics) · YOLOv8/11 — train, val, predict, export, track, pose  
`T11` [TensorRT](https://divine-benevolence.github.io/code/toolbox/tensorrt) · ONNX conversion, engine building, INT8 calibration, dynamic shapes

**What’s Coming Next**

`39` [Interviews in the AI Era](https://divine-benevolence.github.io/code/39_interviews_in_the_ai_era) · AI-assisted rounds, what is still tested, and what is new  
`40` [Drills: AI-Assisted, Debugging & Review Rounds](https://divine-benevolence.github.io/code/40_ai_era_drills) · extend a codebase, find the bug, review a diff, steer a model

**Company Casebook**

`41` [Sample Questions Across Big Tech](https://divine-benevolence.github.io/code/41_big_tech_question_bank) · publicly reported questions by company, mapped to patterns  
`42` [Spotlight: Apple & NVIDIA](https://divine-benevolence.github.io/code/42_apple_and_nvidia) · team-driven loops, ML fundamentals, C++ and CUDA rounds  
`43` [Spotlight: OpenAI & Anthropic](https://divine-benevolence.github.io/code/43_openai_and_anthropic) · practical progressive coding, system design, the AI-use policies  
`44` [Behavioral & Project Deep-Dives](https://divine-benevolence.github.io/code/44_behavioral_and_deep_dives) · STAR stories, the project deep-dive, questions to ask

**Model Optimization**

`45` [The Concept Round](https://divine-benevolence.github.io/code/45_model_optimization_concepts) · quantization, pruning, distillation and kernels, asked as questions  
`46` [Coding Drills](https://divine-benevolence.github.io/code/46_model_optimization_coding) · fake-quantize, per-channel scales, 2:4 masks, fused kernels  
`47` [System Design for Optimization](https://divine-benevolence.github.io/code/47_model_optimization_design) · design a quantization toolkit, an edge deployment, a serving budget

**Instruments**

`◇` [Pattern Atlas](https://divine-benevolence.github.io/code/atlas) · from problem cues to the pattern that solves them  
`✓` [Problem Bank](https://divine-benevolence.github.io/code/problems) · every problem in the guide, filterable, with a tracker  
`▦` [Study Plans](https://divine-benevolence.github.io/code/plans) · two-, four- and eight-week plans  
`⚗` [The Lab Bench](https://divine-benevolence.github.io/code/labs) · every calculator and live trace in one place  
`O` [Complexity Cheat Sheet](https://divine-benevolence.github.io/code/cheatsheet) · what fits in the time limit, and the cost of every structure  
`§` [Sources & Further Reading](https://divine-benevolence.github.io/code/sources) · every repo, book, paper and article used

</details>

---

<details>
<summary><kbd>METRICS</kbd> &nbsp;·&nbsp; 13 chapters &nbsp;<a href="https://divine-benevolence.github.io/metrics/">↗</a></summary>
<br>

Seventy-six measuring instruments on one bench — what each one asks, how it works, and what it cannot see

**Before you measure**

`01` [Choosing an instrument](https://divine-benevolence.github.io/metrics/choosing) · two questions that narrow 76 instruments to three

**Measuring predictions**

`02` [Numbers](https://divine-benevolence.github.io/metrics/numbers) · MAE, RMSE, percentages, R², and forecasts with a spread  
`03` [Yes or no](https://divine-benevolence.github.io/metrics/classes) · precision, recall, F1, MCC, and why rare things spoil a good test  
`04` [Where to draw the line](https://divine-benevolence.github.io/metrics/thresholds) · ROC, precision against recall, and letting costs draw the line  
`05` [How sure is it?](https://divine-benevolence.github.io/metrics/calibration) · whether 70% comes true seven times in ten  
`06` [Ranked lists](https://divine-benevolence.github.io/metrics/ranking) · NDCG, MRR, recall at k, and what readers look at

**Measuring pictures and words**

`07` [Boxes](https://divine-benevolence.github.io/metrics/boxes) · IoU, average precision and its odd habits  
`08` [Shapes](https://divine-benevolence.github.io/metrics/masks) · Dice against the outline, panoptic quality  
`09` [Pictures](https://divine-benevolence.github.io/metrics/images) · PSNR, SSIM, FID and what should replace it  
`10` [Words](https://divine-benevolence.github.io/metrics/text) · BLEU to learned judges, and the lost “not”

**Measuring machinery**

`11` [Two tensors](https://divine-benevolence.github.io/metrics/tensors) · cosine, SQNR and allclose: finding the layer that broke

**Measuring the measurement**

`12` [Real or luck?](https://divine-benevolence.github.io/metrics/doubt) · error bars, paired tests, how many questions you need  
`13` [How numbers mislead](https://divine-benevolence.github.io/metrics/traps) · seven ways a correct number misleads

</details>

---

<details>
<summary><kbd>EVALS</kbd> &nbsp;·&nbsp; 65 chapters &nbsp;<a href="https://divine-benevolence.github.io/evals/">↗</a></summary>
<br>

61 evals for LLMs, agents and swarms — how each is run and scored, and who leads it now

**Start here**

`BP` [The Big Picture](https://divine-benevolence.github.io/evals/big_picture) · the six phases of a model's life, the question each asks, the evals that answer it  
`PT` [The Periodic Table of Evals](https://divine-benevolence.github.io/evals/periodic_table) · all 61 evals on one page, in 19 family columns coloured by phase  
`AN` [Anatomy of an Eval](https://divine-benevolence.github.io/evals/anatomy) · datasets, harnesses, graders and the metrics every eval card uses  
`AA` [The AA Intelligence Index](https://divine-benevolence.github.io/evals/aa_index) · nine evals in four categories, and how the index moved from quizzes to agents  

**LLM evals · Pre-training**

`01` [WikiText perplexity](https://divine-benevolence.github.io/evals/evals/wikitext) · next-token prediction on long Wikipedia articles  
`02` [LAMBADA](https://divine-benevolence.github.io/evals/evals/lambada) · use of long-range context in narrative text  
`03` [ARC (AI2 Reasoning Challenge)](https://divine-benevolence.github.io/evals/evals/arc) · science knowledge plus simple reasoning  
`04` [HellaSwag](https://divine-benevolence.github.io/evals/evals/hellaswag) · commonsense about everyday physical situations  
`05` [MMLU](https://divine-benevolence.github.io/evals/evals/mmlu) · breadth of academic and professional knowledge  
`11` [GSM8K](https://divine-benevolence.github.io/evals/evals/gsm8k) · multi-step arithmetic reasoning in words  
`15` [HumanEval](https://divine-benevolence.github.io/evals/evals/humaneval) · writing a correct short Python function  

**LLM evals · Mid-training**

`07` [MMLU-Pro](https://divine-benevolence.github.io/evals/evals/mmlu-pro) · broad knowledge plus multi-step reasoning  
`08` [Global-MMLU-Lite](https://divine-benevolence.github.io/evals/evals/global-mmlu-lite) · knowledge across languages, with culturally sensitive and agnostic splits  
`12` [MATH-500](https://divine-benevolence.github.io/evals/evals/math-500) · high-school competition maths with exact final answers  
`18` [RULER](https://divine-benevolence.github.io/evals/evals/ruler) · retrieval and reasoning that still works deep into the context window  
`20` [MMMU](https://divine-benevolence.github.io/evals/evals/mmmu) · expert-level reasoning over images  
`21` [RealWorldQA](https://divine-benevolence.github.io/evals/evals/realworldqa) · basic real-world spatial understanding  

**LLM evals · Post-training**

`06` [GPQA Diamond](https://divine-benevolence.github.io/evals/evals/gpqa) · expert-level scientific reasoning that search does not solve  
`09` [HealthBench](https://divine-benevolence.github.io/evals/evals/healthbench) · safe, accurate, well-communicated answers to health questions  
`10` [AA-Omniscience](https://divine-benevolence.github.io/evals/evals/aa-omniscience) · how much a model knows — and whether it abstains instead of guessing  
`13` [FrontierMath](https://divine-benevolence.github.io/evals/evals/frontiermath) · solving new, hard mathematics end to end  
`14` [AIME 2025](https://divine-benevolence.github.io/evals/evals/aime-2025) · olympiad-qualifier problem solving  
`16` [LiveCodeBench](https://divine-benevolence.github.io/evals/evals/livecodebench) · algorithmic problem solving under hidden tests  
`17` [SciCode](https://divine-benevolence.github.io/evals/evals/scicode) · turning scientific knowledge into correct numerical code  
`19` [AA-LCR](https://divine-benevolence.github.io/evals/evals/aa-lcr) · finding and combining facts spread across several long documents  
`22` [MMMU-Pro](https://divine-benevolence.github.io/evals/evals/mmmu-pro) · expert reasoning that truly needs the image  
`23` [LMArena](https://divine-benevolence.github.io/evals/evals/lmarena) · which answer real users prefer, across everyday prompts  
`24` [IFEval](https://divine-benevolence.github.io/evals/evals/ifeval) · obeying explicit, checkable format and content constraints  
`25` [IFBench](https://divine-benevolence.github.io/evals/evals/ifbench) · following new, out-of-distribution output constraints  
`26` [ARC-AGI](https://divine-benevolence.github.io/evals/evals/arc-agi) · skill-acquisition efficiency on novel tasks  
`27` [Humanity's Last Exam](https://divine-benevolence.github.io/evals/evals/hle) · expert-level closed-ended questions no model could answer at launch  
`28` [CritPt](https://divine-benevolence.github.io/evals/evals/critpt) · solving full research problems in modern physics  
`29` [HLE-Diamond](https://divine-benevolence.github.io/evals/evals/hle-diamond) · frontier academic reasoning and knowledge on vetted questions  

**Agent evals · Tools & software**

`30` [BFCL](https://divine-benevolence.github.io/evals/evals/bfcl) · calling the right function with the right arguments — or none  
`31` [τ²-Bench](https://divine-benevolence.github.io/evals/evals/tau-bench) · following policy while using tools and talking to a user  
`32` [τ³-Banking](https://divine-benevolence.github.io/evals/evals/tau3-banking) · retrieving the right policy from a large corpus, then executing account changes  
`33` [EnterpriseOps-Gym](https://divine-benevolence.github.io/evals/evals/enterpriseops-gym) · multi-step planning with tools that change real system state  
`34` [AutomationBench](https://divine-benevolence.github.io/evals/evals/automationbench) · completing business workflows across apps through REST APIs, safely  
`35` [SWE-bench](https://divine-benevolence.github.io/evals/evals/swe-bench) · fixing issues in large, unfamiliar codebases  
`36` [Terminal-Bench](https://divine-benevolence.github.io/evals/evals/terminal-bench) · getting real work done in a shell, end to end  
`37` [FrontierCode](https://divine-benevolence.github.io/evals/evals/frontiercode) · producing changes a maintainer would merge — correct and well made  

**Agent evals · Computer, web & work**

`38` [GAIA](https://divine-benevolence.github.io/evals/evals/gaia) · web browsing, file handling, multimodality and reasoning combined  
`39` [OSWorld](https://divine-benevolence.github.io/evals/evals/osworld) · operating a desktop through screenshots, mouse and keyboard  
`40` [BrowseComp](https://divine-benevolence.github.io/evals/evals/browsecomp) · persistent multi-hop search for an entangled fact  
`41` [GDPval](https://divine-benevolence.github.io/evals/evals/gdpval) · producing professional deliverables that experts would prefer  
`42` [APEX-Agents](https://divine-benevolence.github.io/evals/evals/apex-agents) · long-horizon work across workplace apps in professional services  
`43` [GDP.pdf](https://divine-benevolence.github.io/evals/evals/gdp-pdf) · working as an agent over long real-world documents to meet precise criteria  
`44` [AA-Briefcase](https://divine-benevolence.github.io/evals/evals/aa-briefcase) · doing a consultant's or analyst's project work end to end  
`45` [Harvey LAB](https://divine-benevolence.github.io/evals/evals/harvey-lab) · producing correct legal deliverables without inventing anything  

**Agent evals · Horizon, science & cyber**

`46` [Vending-Bench](https://divine-benevolence.github.io/evals/evals/vending-bench) · staying coherent and profitable over very long runs  
`47` [METR Time Horizon](https://divine-benevolence.github.io/evals/evals/metr-time-horizon) · how long a task an agent can reliably finish  
`48` [MLE-bench](https://divine-benevolence.github.io/evals/evals/mle-bench) · end-to-end ML engineering — data prep, training, tuning, submission  
`49` [Terminal-Bench-Science](https://divine-benevolence.github.io/evals/evals/tb-science) · doing computational research steps end to end  
`50` [FrontierPhysics](https://divine-benevolence.github.io/evals/evals/frontierphysics) · carrying a physics research project from question to manuscript  
`51` [Cybench](https://divine-benevolence.github.io/evals/evals/cybench) · solving real CTF challenges end to end  

**Agent swarm evals**

`52` [Melting Pot](https://divine-benevolence.github.io/evals/evals/melting-pot) · generalising cooperative and competitive behaviour to new partners  
`53` [TheAgentCompany](https://divine-benevolence.github.io/evals/evals/theagentcompany) · completing workplace tasks that need tools and other people  
`54` [MultiAgentBench](https://divine-benevolence.github.io/evals/evals/multiagentbench) · task success of agent teams and the quality of their coordination  
`55` [SOTOPIA](https://divine-benevolence.github.io/evals/evals/sotopia) · achieving social goals while keeping relationships, secrets and norms  
`56` [MAST](https://divine-benevolence.github.io/evals/evals/mast) · where and why multi-agent systems break  
`57` [WideSearch](https://divine-benevolence.github.io/evals/evals/widesearch) · collecting many facts completely and correctly at scale  
`58` [Vending-Bench Arena](https://divine-benevolence.github.io/evals/evals/vending-arena) · strategy and conduct when agents compete and trade with each other  

**Superpowers**

`59` [Big Bench Audio](https://divine-benevolence.github.io/evals/evals/big-bench-audio) · reasoning on spoken input, for native audio and speech-to-speech models  
`60` [Image Arena](https://divine-benevolence.github.io/evals/evals/image-arena) · human preference for generated images  
`61` [LIBERO](https://divine-benevolence.github.io/evals/evals/libero) · following language instructions to manipulate objects

</details>

---

<details>
<summary><kbd>OBJECT DETECTION</kbd> &nbsp;·&nbsp; 62 chapters &nbsp;<a href="https://divine-benevolence.github.io/object-detection/">↗</a></summary>
<br>

IoU to YOLO26 — assignment, losses, DETRs, open-vocabulary, edge deployment

**Orientation**

`00` [The Whole Field on One Page](https://divine-benevolence.github.io/object-detection/00_grand_overview) · six decisions inside every detector, the model map, what to read first  
`01` [A Short History of Finding Things](https://divine-benevolence.github.io/object-detection/01_history) · Viola–Jones → DPM → R-CNN → YOLO/SSD → RetinaNet → DETR → RT-DETR

**Foundations**

`02` [The Detection Problem, Formally](https://divine-benevolence.github.io/object-detection/02_the_detection_problem) · output sets, box parameterisations, coordinate conventions  
`03` [IoU and Its Family](https://divine-benevolence.github.io/object-detection/03_iou_family) · IoU, GIoU, DIoU, CIoU, EIoU, SIoU, NWD, ProbIoU, derived  
`04` [Anchors, Points and Queries](https://divine-benevolence.github.io/object-detection/04_anchors_points_queries) · three ways a network proposes boxes, strides, grids  
`05` [Label Assignment](https://divine-benevolence.github.io/object-detection/05_label_assignment) · hidden heart of detection, max-IoU, ATSS, OTA/SimOTA, TAL  
`06` [Losses](https://divine-benevolence.github.io/object-detection/06_losses) · focal, QFL, VFL, IoU losses, DFL, L1  
`07` [Post-Processing & NMS](https://divine-benevolence.github.io/object-detection/07_post_processing) · greedy, batched, Soft-, DIoU-, Matrix-NMS, WBF — and going NMS-free  
`08` [Metrics](https://divine-benevolence.github.io/object-detection/08_metrics) · AP as pycocotools computes it, AR, LVIS AP, TIDE, how mAP misleads  
`09` [Datasets, Formats & Annotation](https://divine-benevolence.github.io/object-detection/09_datasets_and_annotation) · COCO, Objects365, LVIS, OpenImages, RF100-VL  
`10` [Augmentation](https://divine-benevolence.github.io/object-detection/10_augmentation) · box-aware geometry, mosaic, mixup, copy-paste, LSJ, letterbox

**Building Blocks**

`11` [Backbones](https://divine-benevolence.github.io/object-detection/11_backbones) · ResNet → CSPDarknet → ELAN/GELAN → RepVGG → HGNetV2 → ViT/DINOv2/v3  
`12` [Necks](https://divine-benevolence.github.io/object-detection/12_necks) · FPN, PAN, BiFPN, RepGFPN, gather-and-distribute, hybrid encoders  
`13` [Heads](https://divine-benevolence.github.io/object-detection/13_heads) · coupled vs decoupled, anchor-based vs free, DFL heads

**The Detector Landscape**

`14` [Classic Detectors](https://divine-benevolence.github.io/object-detection/14_classic_detectors) · the R-CNN family, SSD, RetinaNet, FCOS, CenterNet, EfficientDet  
`15` [Very Tiny Detectors](https://divine-benevolence.github.io/object-detection/15_tiny_detectors) · sub-1 M-parameter and MCU detectors, FOMO, Yolo-Fastest, NanoDet  
`16` [Edge Detectors](https://divine-benevolence.github.io/object-detection/16_edge_detectors) · phones, Jetson, NPUs, what makes a model edge-friendly  
`17` [Large Detectors](https://divine-benevolence.github.io/object-detection/17_large_detectors) · Co-DETR, DINO with Swin-L/ViT-L, Objects365 pre-training, the 60+ AP club  
`18` [DETR and Its Descendants](https://divine-benevolence.github.io/object-detection/18_detr_family) · set prediction, Hungarian matching, Deformable → DINO → Co-DETR  
`19` [Real-Time DETRs & ViT Backbones](https://divine-benevolence.github.io/object-detection/19_realtime_detrs_and_vit) · RT-DETR v1–v4, LW-DETR, D-FINE, DEIM/v2, RF-DETR, EdgeCrafter  
`20` [Open-Vocabulary & Grounded Detection](https://divine-benevolence.github.io/object-detection/20_open_vocabulary) · OWL-ViT/v2, GLIP, Grounding DINO, YOLO-World, YOLOE, DINO-X  
`21` [LLM-Based Detection](https://divine-benevolence.github.io/object-detection/21_llm_based_detection) · boxes as tokens, Kosmos-2 → Qwen3-VL, Florence-2, Rex-Omni

**YOLO: The Complete Treatment**

`22` [The YOLO Matrix](https://divine-benevolence.github.io/object-detection/22_yolo_matrix) · eleven orthogonal axes and the version × axis grid  
`23` [Family Tree & Lineage](https://divine-benevolence.github.io/object-detection/23_yolo_family_tree) · who built which YOLO, naming chaos, forks, licenses  
`24` [YOLOv1–v3: Founding Ideas](https://divine-benevolence.github.io/object-detection/24_yolo_v1_to_v3) · grid cells, k-means anchors, Darknet, multi-scale heads  
`25` [YOLOv4–v7 and the Forks](https://divine-benevolence.github.io/object-detection/25_yolo_v4_to_v7) · bag of freebies, CSP, YOLOv5's engineering, YOLOX, PP-YOLOE  
`26` [YOLOv8 → YOLO26 (and YOLO27)](https://divine-benevolence.github.io/object-detection/26_yolo_v8_to_yolo26) · anchor-free + DFL, PGI/GELAN, NMS-free dual assignment  
`27` [Axis 1 — Data](https://divine-benevolence.github.io/object-detection/27_yolo_data) · the YOLO label format, data.yaml, dataset sizing, class balance  
`28` [Axis 2 — Preprocessing & Augmentation](https://divine-benevolence.github.io/object-detection/28_yolo_preprocessing_augmentation) · letterbox maths, rect batches, mosaic internals, mixup  
`29` [Axis 3 — Architecture Anatomy](https://divine-benevolence.github.io/object-detection/29_yolo_architecture) · C3, C2f, C3k2, ELAN, GELAN, SPPF, C2PSA, RepConv, tensor shapes  
`30` [Axis 4 — Assignment & Loss](https://divine-benevolence.github.io/object-detection/30_yolo_assignment_and_loss) · v3 IoU, v5 cross-grid ratios, SimOTA, TAL maths, DFL derivation  
`31` [Axis 5 — Training Recipe](https://divine-benevolence.github.io/object-detection/31_yolo_training_recipe) · SGD/AdamW/MuSGD, LR schedules, warm-up, EMA, nominal batch 64  
`32` [Axis 6 — Hyperparameter Tuning](https://divine-benevolence.github.io/object-detection/32_yolo_hyperparameter_tuning) · genetic evolution, Ray Tune/Optuna, what to tune first, budgets  
`33` [Axis 7 — Metrics & Validation](https://divine-benevolence.github.io/object-detection/33_yolo_metrics_and_validation) · Ultralytics mAP vs pycocotools, val-time NMS, the fitness score  
`34` [Axis 8 — Family Performance](https://divine-benevolence.github.io/object-detection/34_yolo_family_performance) · v5u → YOLO26 (+ YOLO27 preview) on one table, Pareto fronts  
`35` [Axis 9 — Ease of Use, Ecosystem & Licensing](https://divine-benevolence.github.io/object-detection/35_yolo_ease_of_use_and_licensing) · APIs, CLIs, integrations, AGPL vs GPL vs Apache  
`36` [Axis 10 — Export & Deployment](https://divine-benevolence.github.io/object-detection/36_yolo_export_and_deployment) · ONNX, TensorRT, OpenVINO, CoreML, LiteRT, NCNN, RKNN, Hailo  
`37` [Axis 11 — Novel Optimisations](https://divine-benevolence.github.io/object-detection/37_yolo_novel_optimizations) · re-param, PGI, dual assignment, MuSGD, STAL, area attention  
`38` [YOLO Beyond Boxes](https://divine-benevolence.github.io/object-detection/38_yolo_beyond_boxes) · segmentation, pose, OBB, classification, open-vocab, tracking  
`39` [Hands-On: YOLO From Scratch](https://divine-benevolence.github.io/object-detection/39_yolo_from_scratch) · build, train and evaluate a modern YOLO on a CPU with odlab

**Training & Data Strategy**

`40` [Training Detectors in Practice](https://divine-benevolence.github.io/object-detection/40_training_in_practice) · fine-tuning vs scratch, small data, long tail, class imbalance  
`41` [Small Objects](https://divine-benevolence.github.io/object-detection/41_small_objects) · why small objects fail, P2 heads, high resolution, SAHI tiling  
`42` [Label-Efficient Learning & Distillation](https://divine-benevolence.github.io/object-detection/42_label_efficient_and_distillation) · semi-supervised teachers, auto-labelling with foundation models  
`43` [Oriented, 3D, Video & Domain Shift](https://divine-benevolence.github.io/object-detection/43_specialized_detection) · OBB maths, crowded scenes, LiDAR/BEV, video, domain adaptation

**Deployment**

`44` [Hardware & Runtimes](https://divine-benevolence.github.io/object-detection/44_hardware_and_runtimes) · GPUs, CPUs, edge NPUs, MCUs, the operator-support matrix  
`45` [Quantising & Compressing Detectors](https://divine-benevolence.github.io/object-detection/45_quantization_and_compression) · why detectors quantize worse than classifiers, sensitive layers  
`46` [Measuring Latency Honestly](https://divine-benevolence.github.io/object-detection/46_measuring_latency) · what is in "1.7 ms", pre/post-processing, batch, warm-up  
`47` [Detection in Production](https://divine-benevolence.github.io/object-detection/47_production_systems) · pipelines, per-class thresholds, calibration, monitoring

**Practice & Decisions**

`48` [Hands-On: Fine-Tune, Evaluate, Export](https://divine-benevolence.github.io/object-detection/48_handson_finetune_export) · YOLO26 vs RF-DETR on one custom dataset, evaluated and exported  
`49` [Hands-On: Zero-Shot → Edge](https://divine-benevolence.github.io/object-detection/49_handson_zero_shot_to_edge) · auto-label with YOLOE / Grounding DINO / a VLM, train a nano model  
`50` [The Debugging Playbook](https://divine-benevolence.github.io/object-detection/50_debugging_playbook) · symptom → cause → diagnostic → fix, training to deployment  
`51` [The Decision Guide](https://divine-benevolence.github.io/object-detection/51_decision_guide) · flowcharts by constraint, each ending in a concrete model + recipe  
`52` [The Frontier](https://divine-benevolence.github.io/object-detection/52_frontier) · detection as language, unified perception, test-time compute

**Interactive**

`LAB` [Interactive Labs](https://divine-benevolence.github.io/object-detection/labs) · all six labs on one page  
`MAP` [Detection Atlas](https://divine-benevolence.github.io/object-detection/atlas) · filter, sort and plot every detector in the book

**Appendices**

`A` [Glossary & Symbols](https://divine-benevolence.github.io/object-detection/appendix_a_glossary) · every term and symbol, one canonical definition each  
`B` [Math Reference](https://divine-benevolence.github.io/object-detection/appendix_b_math) · IoU gradients, focal-loss derivative, DFL optimum  
`C` [Model Index](https://divine-benevolence.github.io/object-detection/appendix_c_model_index) · every detector × params × FLOPs × AP × latency × license  
`D` [Dataset Index](https://divine-benevolence.github.io/object-detection/appendix_d_datasets) · every dataset × size × classes × domain × license  
`E` [Hardware & Export Matrix](https://divine-benevolence.github.io/object-detection/appendix_e_hardware_export_matrix) · runtime × operator support × precision × NMS × known traps  
`F` [Bibliography](https://divine-benevolence.github.io/object-detection/appendix_f_bibliography) · reading list by theme, with a suggested order  
`G` [Question Bank](https://divine-benevolence.github.io/object-detection/appendix_g_question_bank) · 120 self-test and interview questions with answers

</details>

---

<details>
<summary><kbd>VECTORIZATION</kbd> &nbsp;·&nbsp; 32 chapters &nbsp;<a href="https://divine-benevolence.github.io/vectorization/">↗</a></summary>
<br>

One lane to ten thousand — SIMD, batching, vmap, GPUs and matrix engines

**Orientation**

`00` [Why Think About Vectorization?](https://divine-benevolence.github.io/vectorization/00_why_vectorization) · unused lanes (14.4×), energy spent deciding, interpreter overhead (834×)  
`01` [The Whole Field on One Page](https://divine-benevolence.github.io/vectorization/01_grand_overview) · vectorization stack as a building, the six questions  
`02` [A Field Guide to Vectorizable Workloads](https://divine-benevolence.github.io/vectorization/02_domains) · ten loop species across 14 domains, batching across instances

**The Mental Model**

`03` [Lanes, Registers & the SIMD Contract](https://divine-benevolence.github.io/vectorization/03_lanes_and_registers) · V = w/e, the four promises of SIMD, eight instruction families  
`04` [Seeing Vectors: A Visual Grammar](https://divine-benevolence.github.io/vectorization/04_seeing_vectors) · seven drawings, from register strips to rooflines  
`05` [From Cray-1 to Tensor Cores](https://divine-benevolence.github.io/vectorization/05_history) · fifty years of vector machines and the arguments that recur

**Legality & Profitability**

`06` [Dependences & Aliasing](https://divine-benevolence.github.io/vectorization/06_dependences) · d ≤ 0 or d ≥ V rule, aliasing, NumPy's copy semantics  
`07` [Memory Is the Real Vector](https://divine-benevolence.github.io/vectorization/07_memory_layout) · cache lines, stride, AoS vs SoA, tensor layouts, coalescing  
`08` [Masks, Predication, Divergence & Tails](https://divine-benevolence.github.io/vectorization/08_control_flow) · if-conversion, safe speculation, masking across ISAs  
`09` [Is It Worth It? Roofline, Amdahl & Real Ceilings](https://divine-benevolence.github.io/vectorization/09_profitability) · a measured roofline, the scalar ridge point, Amdahl, latency chains

**The Toolbox**

`10` [The Technique Catalogue](https://divine-benevolence.github.io/vectorization/10_technique_catalogue) · 44 techniques as a periodic table, parallel scan, histograms  
`11` [Array Programming: NumPy, PyTorch & einsum](https://divine-benevolence.github.io/vectorization/11_array_programming) · per-call cost model, np.vectorize exposed, broadcasting, einsum  
`12` [Automatic Batching: vmap, jit & Friends](https://divine-benevolence.github.io/vectorization/12_vmap) · batching rules on real jaxprs, GEMV → GEMM, what vmap cannot batch  
`13` [Compiler Auto-Vectorization](https://divine-benevolence.github.io/vectorization/13_auto_vectorization) · vectorizer's six steps, real gcc/clang remarks  
`14` [Explicit SIMD: Intrinsics, Libraries & SPMD](https://divine-benevolence.github.io/vectorization/14_explicit_simd) · intrinsics, measured accumulators, SVE, RISC-V V, Highway, ISPC

**Accelerators & Silicon**

`15` [GPUs: SIMT, Warps & Tiles](https://divine-benevolence.github.io/vectorization/15_gpus_simt) · warps as vectors, coalescing, shuffles, tensor cores, Triton  
`16` [Matrix Engines: Systolic Arrays, Tensor Cores, AMX & SME](https://divine-benevolence.github.io/vectorization/16_matrix_engines) · operand reuse, systolic dataflows, AMX measured at 13× AVX-512  
`17` [The Architect's View: Designing Vector Hardware](https://divine-benevolence.github.io/vectorization/17_architects_view) · what grows with width, length-agnostic ISAs, datatypes as area

**ML Systems**

`18` [Vectorizing ML Kernels](https://divine-benevolence.github.io/vectorization/18_ml_kernels) · vectorized exp, online softmax, Welford, GEMM microkernel, FlashAttention  
`19` [Batching: Vectorization at System Scale](https://divine-benevolence.github.io/vectorization/19_batching_systems) · batch size is arithmetic intensity, continuous batching

**Practice & Thinking**

`20` [Hands-On: One Kernel, Eight Rungs](https://divine-benevolence.github.io/vectorization/20_handson_ladder) · pairwise distances from Python to AVX-512, measured  
`21` [The Debugging & Profiling Playbook](https://divine-benevolence.github.io/vectorization/21_debugging_playbook) · four symptoms, triage tables, a profiler-free "did it vectorize?" check  
`22` [Questions Worth Pondering & The Decision Guide](https://divine-benevolence.github.io/vectorization/22_questions_worth_pondering) · forty questions on seven cork boards, first moves by starting point  
`23` [Where to Go Next](https://divine-benevolence.github.io/vectorization/23_where_next) · a metro map into quantization, compilers, GPUs, silicon, serving

**Interactive**

`LAB` [Interactive Labs](https://divine-benevolence.github.io/vectorization/labs) · all ten labs on one page  
`MAP` [Vector ISA Atlas](https://divine-benevolence.github.io/vectorization/atlas) · every vector ISA and matrix engine from the Cray-1 to Ironwood

**Appendices**

`A` [Glossary & Symbols](https://divine-benevolence.github.io/vectorization/appendix_a_glossary) · every term and symbol, one definition each  
`B` [Math Reference](https://divine-benevolence.github.io/vectorization/appendix_b_math) · every formula with its numerical check  
`C` [Technique Index](https://divine-benevolence.github.io/vectorization/appendix_c_technique_index) · 44 techniques × legality × payoff × failure mode  
`D` [Hardware Matrix](https://divine-benevolence.github.io/vectorization/appendix_d_hardware_matrix) · ISA × width × masking × gather × ML types  
`E` [Bibliography](https://divine-benevolence.github.io/vectorization/appendix_e_bibliography) · reading list by theme, with a suggested order  
`F` [Question Bank](https://divine-benevolence.github.io/vectorization/appendix_f_question_bank) · sixty self-test and interview questions keyed to chapters

</details>

---

<details>
<summary><kbd>PROGRAMMING</kbd> &nbsp;·&nbsp; 29 chapters &nbsp;<a href="https://divine-benevolence.github.io/programming/">↗</a></summary>
<br>

Bytecode to dynamic programming — Python internals, metaprogramming, algorithms

**Orientation**

`00` [The Whole Subject on One Page](https://divine-benevolence.github.io/programming/00_grand_overview) · execution, expression, technique — programs and solutions are data

**How Python Executes**

`01` [From Source to Bytecode](https://divine-benevolence.github.io/programming/01_from_source_to_bytecode) · tokens → PEG parser → AST → symtable → bytecode → the evaluation loop  
`02` [Objects, Names & Memory](https://divine-benevolence.github.io/programming/02_objects_names_and_memory) · names are bindings, aliasing, is vs ==, refcounting  
`03` [Scope, Closures & Binding](https://divine-benevolence.github.io/programming/03_scope_closures_and_binding) · LEGB decided at compile time, UnboundLocalError, cells, nonlocal  
`04` [The Data Model & Attribute Lookup](https://divine-benevolence.github.io/programming/04_the_data_model_and_attribute_lookup) · the exact obj.attr algorithm, C3 linearization, super(), hashing  
`05` [Iterators, Generators & Coroutines](https://divine-benevolence.github.io/programming/05_iterators_generators_and_coroutines) · for desugared, generators as suspended frames, send/yield from

**Paradigms**

`06` [Functional Programming](https://divine-benevolence.github.io/programming/06_functional_programming) · purity, higher-order functions, functools, immutability  
`07` [Types & Static Typing](https://divine-benevolence.github.io/programming/07_types_and_static_typing) · gradual, nominal vs structural, PEP 695 generics, variance derived  
`08` [Concurrency & Parallelism](https://divine-benevolence.github.io/programming/08_concurrency_and_parallelism) · what the GIL protects, threads vs processes, asyncio, free-threading

**Metaprogramming**

`09` [Decorators](https://divine-benevolence.github.io/programming/09_decorators) · the metaprogramming ladder, wraps, factories, ParamSpec typing  
`10` [Descriptors](https://divine-benevolence.github.io/programming/10_descriptors) · how methods bind, property/classmethod rebuilt, __set_name__  
`11` [Metaclasses & Class Creation](https://divine-benevolence.github.io/programming/11_metaclasses_and_class_creation) · class statement desugared, __prepare__, __init_subclass__ first  
`12` [Introspection, AST & Code Generation](https://divine-benevolence.github.io/programming/12_introspection_ast_and_codegen) · inspect, AST transforms, exec scoping, import hooks

**Algorithmic Techniques**

`13` [Complexity & Cost Models](https://divine-benevolence.github.io/programming/13_complexity_and_cost_models) · asymptotics done right, amortized analysis, a measured cost model  
`14` [Recursion & Divide and Conquer](https://divine-benevolence.github.io/programming/14_recursion_and_divide_and_conquer) · recursion as induction, the master theorem, merge sort  
`15` [Dynamic Programming I — Foundations](https://divine-benevolence.github.io/programming/15_dynamic_programming_foundations) · seven-field DP recipe, memoization vs tabulation, coin change  
`16` [Dynamic Programming II — Patterns](https://divine-benevolence.github.io/programming/16_dynamic_programming_patterns) · interval, LIS in O(n log n), edit distance, bitmask; Viterbi, CTC, DTW  
`17` [Greedy Algorithms](https://divine-benevolence.github.io/programming/17_greedy_algorithms) · greedy-choice property, exchange arguments, interval scheduling  
`18` [Graph Algorithms](https://divine-benevolence.github.io/programming/18_graph_algorithms) · BFS/DFS, topological sort, Dijkstra, Bellman–Ford, union-find, MST  
`19` [Data Structure Internals](https://divine-benevolence.github.io/programming/19_data_structure_internals) · CPython's list, dict, set, deque, heapq from the source  
`20` [Bit Manipulation](https://divine-benevolence.github.io/programming/20_bit_manipulation) · two’s complement, lowbit tricks, subset enumeration, IEEE-754

**Performance**

`21` [Profiling & Optimization](https://divine-benevolence.github.io/programming/21_profiling_and_optimization) · timeit, cProfile, sampling profilers, tracemalloc  
`22` [Beyond Python](https://divine-benevolence.github.io/programming/22_beyond_python) · ctypes, Cython, Numba, mypyc, pybind11/nanobind, PyO3

**Synthesis**

`23` [The Problem-Solving Playbook](https://divine-benevolence.github.io/programming/23_problem_solving_playbook) · from constraints to technique, brute → memo → table → optimize

**Appendices**

`A` [Glossary](https://divine-benevolence.github.io/programming/appendix_a_glossary) · every term, one canonical definition  
`B` [Complexity Reference](https://divine-benevolence.github.io/programming/appendix_b_complexity_reference) · cost of every built-in operation used in the book  
`C` [DP Catalogue](https://divine-benevolence.github.io/programming/appendix_c_dp_catalogue) · every DP problem: state, transition, complexity, chapter  
`D` [Python Version Matrix](https://divine-benevolence.github.io/programming/appendix_d_python_versions) · every version-gated feature, 3.8 → 3.15  
`E` [Bibliography](https://divine-benevolence.github.io/programming/appendix_e_bibliography) · books, PEPs, source files, and a reading order

</details>

---

<details>
<summary><kbd>QUANTIZATION</kbd> &nbsp;·&nbsp; 56 chapters &nbsp;<a href="https://divine-benevolence.github.io/quantization/">↗</a></summary>
<br>

The affine map to the accelerator — PTQ, QAT, GPTQ, AWQ, FP4, GGUF and kernels

**Orientation**

`00` [The Whole Field on One Page](https://divine-benevolence.github.io/quantization/00_grand_overview) · the six independent axes of every quantization decision

**Foundations**

`01` [Hardware & the Q/DQ Contract](https://divine-benevolence.github.io/quantization/01_hardware_and_the_qdq_contract) · what accelerators execute, when Q/DQ nodes are free, requantization  
`02` [Number Formats & Bit Layouts](https://divine-benevolence.github.io/quantization/02_number_formats) · FP32 → FP4, INT8 → ternary, NF4, MXFP4, NVFP4  
`03` [The Quantization Formula, Derived](https://divine-benevolence.github.io/quantization/03_the_quantization_formula) · affine vs symmetric, rounding vs clipping, SQNR, integer-only inference  
`04` [Granularity](https://divine-benevolence.github.io/quantization/04_granularity) · per-tensor → channel → group → block → token, and what each costs  
`05` [Q/DQ in the Graph](https://divine-benevolence.github.io/quantization/05_graph_representation) · fake vs real quant, ONNX QDQ, BN folding, residual scale sharing  
`06` [Calibration](https://divine-benevolence.github.io/quantization/06_calibration) · min-max, percentile, KL, MSE, Hessian-weighted — and when each fails  
`07` [Choosing the Targets](https://divine-benevolence.github.io/quantization/07_what_to_quantize) · weights, activations, KV cache, gradients — what each buys you

**Methods & Regimes**

`08` [Beyond PTQ vs QAT](https://divine-benevolence.github.io/quantization/08_method_taxonomy) · the six axes people miss  
`09` [Dynamic vs Static](https://divine-benevolence.github.io/quantization/09_dynamic_vs_static) · runtime ranges: cheap for LLM decode, costly for CNN latency  
`10` [Data-Free & Zero-Shot](https://divine-benevolence.github.io/quantization/10_data_free_quantization) · cross-layer equalization, bias correction, ZeroQ, HQQ  
`11` [Layer-wise Reconstruction PTQ](https://divine-benevolence.github.io/quantization/11_reconstruction_ptq) · AdaRound, BRECQ, QDrop, OBQ — learned rounding  
`12` [QAT Foundations](https://divine-benevolence.github.io/quantization/12_qat_foundations) · STE and its bias, LSQ, PACT, BN handling, recipes that converge  
`13` [Quantization-Aware Distillation](https://divine-benevolence.github.io/quantization/13_quantization_aware_distillation) · quantized student, full-precision teacher  
`14` [Mixed Precision & Bit Allocation](https://divine-benevolence.github.io/quantization/14_mixed_precision_search) · sensitivity, HAWQ, HAQ, Pareto frontiers  
`15` [The Outlier Problem](https://divine-benevolence.github.io/quantization/15_outliers) · why outliers exist and the four fixes: clip, isolate, equalize, rotate  
`16` [Non-Uniform & Codebook](https://divine-benevolence.github.io/quantization/16_nonuniform_and_codebook) · k-means, VQ/PQ, AQLM, QuIP# lattices, NF4

**CNNs & Vision**

`17` [What Breaks in a ConvNet](https://divine-benevolence.github.io/quantization/17_cnn_quantization_anatomy) · depthwise convs, SE blocks, residual requant, first/last layers  
`18` [CNN PTQ Recipes](https://divine-benevolence.github.io/quantization/18_cnn_ptq_practice) · the canonical config and the escalation ladder  
`19` [CNN QAT Recipes](https://divine-benevolence.github.io/quantization/19_cnn_qat_practice) · epoch budgets, observer/BN freezing, recovering MobileNetV3  
`20` [Detection & Dense Prediction](https://divine-benevolence.github.io/quantization/20_detection_and_dense_prediction) · why detectors quantize worse than classifiers  
`21` [Quantizing Vision Transformers](https://divine-benevolence.github.io/quantization/21_vision_transformers) · post-LayerNorm and post-Softmax distributions

**LLM Quantization**

`22` [Why LLMs Are Different](https://divine-benevolence.github.io/quantization/22_why_llms_differ) · memory-bound decode and the roofline argument  
`23` [Weight-Only Baselines](https://divine-benevolence.github.io/quantization/23_weight_only_baselines) · LLM.int8(), NF4, HQQ, Quanto, TorchAO  
`24` [GPTQ](https://divine-benevolence.github.io/quantization/24_gptq) · OBS → OBC → GPTQ derived, act-order, group size, damping  
`25` [AWQ](https://divine-benevolence.github.io/quantization/25_awq) · activation-aware salience and the scale search  
`26` [SmoothQuant](https://divine-benevolence.github.io/quantization/26_smoothquant) · the α migration rule, folding into LayerNorm  
`27` [Rotation & Incoherence](https://divine-benevolence.github.io/quantization/27_rotation_methods) · QuaRot, SpinQuant, FlatQuant, DuQuant  
`28` [W4A8 & Full-Stack Schemes](https://divine-benevolence.github.io/quantization/28_w4a8_and_fullstack) · QServe, Atom, OmniQuant — cheap dequantization  
`29` [FP8 & FP4](https://divine-benevolence.github.io/quantization/29_fp8_and_fp4) · E4M3/E5M2 recipes, NVFP4 vs MXFP4  
`30` [2-Bit and Below](https://divine-benevolence.github.io/quantization/30_extreme_low_bit) · QuIP#, AQLM, BitNet b1.58 — and where quality collapses  
`31` [KV-Cache Quantization](https://divine-benevolence.github.io/quantization/31_kv_cache_quantization) · KIVI, KVQuant, FP8 KV, PagedAttention interaction  
`32` [Fine-Tuning Quantized Models](https://divine-benevolence.github.io/quantization/32_quantized_finetuning) · QLoRA, LoftQ, QA-LoRA and the merge-time trap  
`33` [MoE, SSMs & Multimodal](https://divine-benevolence.github.io/quantization/33_moe_ssm_multimodal) · per-expert scales, router precision, Mamba  
`34` [Do LLM Methods Work on CNNs?](https://divine-benevolence.github.io/quantization/34_cross_pollination) · what transfers, what doesn’t, and the recipe

**Formats**

`35` [GGUF I — Container & Blocks](https://divine-benevolence.github.io/quantization/35_gguf_part1) · block-based layouts, Q4_0 … Q8_0 byte by byte  
`36` [GGUF II — K-Quants & I-Quants](https://divine-benevolence.github.io/quantization/36_gguf_part2) · superblocks, IQ codebooks, imatrix, the selection table  
`37` [Every Other Format](https://divine-benevolence.github.io/quantization/37_other_formats) · compressed-tensors, EXL2/3, ONNX, TFLite, MLX, CoreML

**Frameworks & Kernels**

`38` [PyTorch Quantization](https://divine-benevolence.github.io/quantization/38_pytorch_quantization) · eager → FX → PT2E, observers, TorchAO  
`39` [Vendor & Edge Toolchains](https://divine-benevolence.github.io/quantization/39_deployment_toolchains) · TensorRT, ORT, OpenVINO, QNN, Hailo, CoreML  
`40` [LLM Serving Stacks](https://divine-benevolence.github.io/quantization/40_llm_serving_stacks) · vLLM, SGLang, TensorRT-LLM, llama.cpp — which format runs where  
`41` [How a Quantized Matmul Runs](https://divine-benevolence.github.io/quantization/41_quantized_kernels) · dp4a, Marlin/Machete, dequant-fused GEMV

**Practice**

`42` [Hands-On: Quantizing a CNN](https://divine-benevolence.github.io/quantization/42_handson_cnn_ptq) · calibrators from scratch, MobileNetV2 fails and recovers  
`43` [Hands-On: Export & Deploy](https://divine-benevolence.github.io/quantization/43_handson_export_and_deploy) · PT2E → ONNX QDQ → ORT and TensorRT INT8  
`44` [Hands-On: QAT From Scratch](https://divine-benevolence.github.io/quantization/44_handson_qat) · an STE function and LSQ quantizer by hand  
`45` [Hands-On: Quantizing an LLM](https://divine-benevolence.github.io/quantization/45_handson_llm) · GPTQ, AWQ, SmoothQuant, FP8 served on vLLM  
`46` [Hands-On: GGUF End to End](https://divine-benevolence.github.io/quantization/46_handson_gguf) · convert → imatrix → quantize → perplexity  
`47` [The Debugging Playbook](https://divine-benevolence.github.io/quantization/47_debugging_playbook) · symptom → cause → diagnostic → fix  
`48` [Evaluating Honestly](https://divine-benevolence.github.io/quantization/48_evaluating_quantized_models) · KL to the FP model, latency, energy, misleading comparisons  
`49` [The Decision Guide](https://divine-benevolence.github.io/quantization/49_decision_guide) · flowcharts that end in a concrete recipe

**Instruments**

`L` [The Lab Bench](https://divine-benevolence.github.io/quantization/labs) · 57 configurable instruments, from a ruler with too few marks to a GGUF hex dump

**Appendices**

`A` [Glossary & Symbols](https://divine-benevolence.github.io/quantization/appendix_a_glossary) · every term and symbol, one definition each  
`B` [Math Reference](https://divine-benevolence.github.io/quantization/appendix_b_math) · MSE-optimal scale, KL objective, OBS update, STE bias  
`C` [Method Index](https://divine-benevolence.github.io/quantization/appendix_c_method_index) · every method × year × bits × granularity × tooling  
`D` [Hardware Capability Matrix](https://divine-benevolence.github.io/quantization/appendix_d_hardware_matrix) · accelerator × precisions × accumulator × toolchain  
`E` [Bibliography](https://divine-benevolence.github.io/quantization/appendix_e_bibliography) · the reading list by theme

</details>

---

<details>
<summary><kbd>MODEL OPTIMIZATION</kbd> &nbsp;·&nbsp; 26 chapters &nbsp;<a href="https://divine-benevolence.github.io/model-optimization/">↗</a></summary>
<br>

Ninety-nine ways to make a network smaller, faster and cheaper — formats to silicon

**Foundations**

`01` [The Optimization Landscape](https://divine-benevolence.github.io/model-optimization/01_landscape) · which of memory, latency, throughput or energy binds  
`02` [Number Formats](https://divine-benevolence.github.io/model-optimization/02_number_formats) · FP32 to FP4, block floating point, OCP MX, NVFP4  
`03` [Quantization Fundamentals](https://divine-benevolence.github.io/model-optimization/03_quantization_fundamentals) · the affine map, 6 dB per bit, granularity, integer GEMM  
`04` [Calibration & Range Estimation](https://divine-benevolence.github.io/model-optimization/04_calibration) · observers, percentile, KL, MSE search, ACIQ  
`05` [Arbitrary Bit-Width Quantization](https://divine-benevolence.github.io/model-optimization/05_arbitrary_bitwidth) · 3/5/6-bit packing, ExMy, bit-serial, Matryoshka

**Post-Training Quantization**

`06` [Classic PTQ](https://divine-benevolence.github.io/model-optimization/06_classic_ptq) · equalize, correct, round — CLE, AdaRound, BRECQ  
`07` [LLM Weight-Only PTQ](https://divine-benevolence.github.io/model-optimization/07_llm_weight_only) · GPTQ implemented, AWQ, QuIP#, QTIP, GGUF, EXL3  
`08` [Outliers, Rotations & W4A4](https://divine-benevolence.github.io/model-optimization/08_outliers_and_w4a4) · SmoothQuant, SpinQuant, QuaRot, NVFP4 on Blackwell  
`09` [Mixed Precision & Sensitivity](https://divine-benevolence.github.io/model-optimization/09_mixed_precision) · HAWQ, HAQ, bits as a knapsack

**Training-Aware Compression**

`10` [Quantization-Aware Training](https://divine-benevolence.github.io/model-optimization/10_qat) · STE, LSQ, PACT, ParetoQ, BitNet b1.58  
`11` [Knowledge Distillation & QAD](https://divine-benevolence.github.io/model-optimization/11_distillation) · logit and feature KD, on-policy distillation, QAD  
`12` [LoRA, QLoRA & Variants](https://divine-benevolence.github.io/model-optimization/12_lora_peft) · NF4 bases, DoRA, LoftQ, merging without breaking

**Sparsity & Pruning**

`13` [Sparsity Patterns](https://divine-benevolence.github.io/model-optimization/13_sparsity) · 2:4 sparse tensor cores, activation and contextual sparsity  
`14` [Pruning](https://divine-benevolence.github.io/model-optimization/14_pruning) · SparseGPT implemented, Wanda, Minitron, MoE expert pruning

**Architecture**

`15` [Low-Rank, Clustering & Palettization](https://divine-benevolence.github.io/model-optimization/15_low_rank_and_sharing) · SVD-LLM, SVDQuant, Deep Compression  
`16` [Reparameterization, Compact Blocks & NAS](https://divine-benevolence.github.io/model-optimization/16_compact_architectures) · RepVGG, MobileOne, Once-for-All  
`17` [Dynamic Inference](https://divine-benevolence.github.io/model-optimization/17_dynamic_inference) · early exit, token merging, EAGLE-3, KV eviction

**Compilers & Hardware**

`18` [Graph Optimization & Compilers](https://divine-benevolence.github.io/model-optimization/18_graph_optimization) · fusion, layout, memory planning, a toy compiler  
`19` [Dataflow vs NPU Processing](https://divine-benevolence.github.io/model-optimization/19_dataflow_vs_npu) · systolic overlays vs spatial dataflow, FPGAs, wafer-scale

**Practice**

`20` [Stacking Techniques](https://divine-benevolence.github.io/model-optimization/20_stacking) · ordering rules, compatibility matrix, 14 recipes  
`21` [Toolkits & Workflows](https://divine-benevolence.github.io/model-optimization/21_toolkits) · ModelOpt, llm-compressor, torchao, NNCF, AIMET  
`22` [Evaluating & Debugging](https://divine-benevolence.github.io/model-optimization/22_evaluation_debugging) · KL and flip rates, honest comparisons, SQNR sweeps

**Instruments**

`T` [The Table of 99 Techniques](https://divine-benevolence.github.io/model-optimization/atlas) · filter every technique by data, model, hardware, risk  
`F` [Technique Finder](https://divine-benevolence.github.io/model-optimization/finder) · five questions in, an ordered recipe out  
`L` [The Bench](https://divine-benevolence.github.io/model-optimization/labs) · all eleven interactive labs  
`G` [Glossary](https://divine-benevolence.github.io/model-optimization/glossary) · every term, linked to the chapter that develops it

</details>

---

<details>
<summary><kbd>HARDWARE ENGINEERING</kbd> &nbsp;·&nbsp; 42 chapters &nbsp;<a href="https://divine-benevolence.github.io/hardware/">↗</a></summary>
<br>

Chip design for ML engineers, from one switch up — pathway, RTL, SRAM, bit-exactness, CoWoS

**Pathway · Start here**

`S00` [The Big Picture](https://divine-benevolence.github.io/hardware/big_picture) · scroll from one PyTorch layer down to a transistor and back out to a packaged chip  
`MAP` [The Pathway Map](https://divine-benevolence.github.io/hardware/pathway) · eighteen steps in six legs, and a concept map of all 155 ideas

**Pathway A · Switch to circuit**

`S01` [Switches: Bits, Transistors & Dies](https://divine-benevolence.github.io/hardware/p01_switches) · what a bit physically is, CMOS, and what “5 nm” means  
`S02` [Gates: Computing With Switches](https://divine-benevolence.github.io/hardware/p02_gates) · truth tables, why NAND builds anything, propagation delay, the mux  
`S03` [Arithmetic: Adders, Multipliers & the MAC](https://divine-benevolence.github.io/hardware/p03_arithmetic) · two’s complement, the adder, the multiplier’s bits², the MAC  
`S04` [Memory & the Clock](https://divine-benevolence.github.io/hardware/p04_memory_and_clock) · latches, flip-flops, registers, and the MAC’s accumulator

**Pathway B · Describing hardware**

`S05` [RTL: The One Picture of Every Chip](https://divine-benevolence.github.io/hardware/p05_rtl) · registers, logic and a clock; datapath vs control; finite-state machines  
`S06` [Verilog & Simulation](https://divine-benevolence.github.io/hardware/p06_verilog) · the MAC line by line, a testbench, waveforms  
`S07` [Synthesis: From Code to Gates](https://divine-benevolence.github.io/hardware/p07_synthesis) · netlists, standard cells, gate equivalents counted with Yosys  
`S08` [Timing: How Fast Can It Tick?](https://divine-benevolence.github.io/hardware/p08_timing) · critical path, slack, pipelining, power, clock domains

**Pathway C · Making it real**

`S09` [Other Routes: HLS, Generators & FPGAs](https://divine-benevolence.github.io/hardware/p09_hls_and_fpgas) · by hand, from C++, or from a program — and the chip you rewire  
`S10` [Making Silicon: From Netlist to Wafer](https://divine-benevolence.github.io/hardware/p10_making_silicon) · floorplan to GDSII, tape-out, yield, NRE and PPA  
`S11` [Memory: SRAM, DRAM & Moving Data](https://divine-benevolence.github.io/hardware/p11_memory) · macros, HBM, bandwidth, the hierarchy, DMA

**Pathway D · Building an ML chip**

`S12` [The Accelerator: MAC Arrays & Buffers](https://divine-benevolence.github.io/hardware/p12_accelerator) · what an NPU does instead of a CPU: stationary operands, line buffers, TOPS/W  
`S13` [SoC & Package: The Chip Around It](https://divine-benevolence.github.io/hardware/p13_soc_and_package) · IP blocks, NoC, AXI, PHYs, chiplets, interposers, CoWoS, UCIe  
`S14` [Software Meets Silicon](https://divine-benevolence.github.io/hardware/p14_software) · firmware, registers, command streams, tiling, compiler mode

**Pathway E · Getting the numbers right**

`S15` [Fixed Point: Integers With a Point](https://divine-benevolence.github.io/hardware/p15_fixed_point) · Q formats, rounding modes, saturation, requantization, LUTs  
`S16` [The Four Models & Bit-Exactness](https://divine-benevolence.github.io/hardware/p16_four_models) · FP32, quantized, C model, RTL — compared pairwise, then bit for bit  
`S17` [Verification: Proving It Works](https://divine-benevolence.github.io/hardware/p17_verification) · scoreboards, coverage, cocotb, formal on a planted bug, emulators

**Pathway F · The whole picture**

`S18` [Architectures, Co-design & the Room](https://divine-benevolence.github.io/hardware/p18_whole_picture) · SIMD to wafer-scale, co-design, and who sits in the design review

**Orientation**

`01` [The Room: Who Builds a Chip](https://divine-benevolence.github.io/hardware/01_the_room) · who owns what in an ML-ASIC review, the milestones, a map of the jargon  
`02` [The Abstraction Ladder](https://divine-benevolence.github.io/hardware/02_abstraction_ladder) · PyTorch to polygons in seven rungs, from FP32 to GDSII

**Describing Hardware**

`03` [Verilog & RTL for ML Engineers](https://divine-benevolence.github.io/hardware/03_verilog_and_rtl) · registers plus logic, a MAC simulated cycle by cycle  
`04` [Clocks, Registers & Pipelines](https://divine-benevolence.github.io/hardware/04_clocks_registers_pipelines) · the critical path, setup and hold, pipelining, clock domains  
`05` [Three Ways to Write RTL](https://divine-benevolence.github.io/hardware/05_hand_hls_generators) · manual design, C-to-RTL HLS, generators and compiler-generated RTL  
`06` [FPGAs: Hardware You Can Rewire](https://divine-benevolence.github.io/hardware/06_fpgas) · LUTs, DSP slices, one MAC mapped two ways, the FPGA–ASIC gap

**The Physical Budget**

`07` [Gate Count & Area](https://divine-benevolence.github.io/hardware/07_gate_count_and_area) · gate equivalents measured with Yosys, multipliers grow with bits²  
`08` [Memory on the Die](https://divine-benevolence.github.io/hardware/08_memory_on_the_die) · flip-flops vs SRAM, register files, ROM, OTP, eFuse, mm² per MiB  
`09` [Anatomy of an ML Accelerator](https://divine-benevolence.github.io/hardware/09_accelerator_anatomy) · MAC arrays, dataflows, line buffers, post-processing  
`10` [PPA & Die Economics](https://divine-benevolence.github.io/hardware/10_ppa_and_die_economics) · power, performance, area — and why 2× the die costs more than 2×

**Bit-Exactness**

`11` [Fixed-Point the Way Silicon Does It](https://divine-benevolence.github.io/hardware/11_fixed_point) · Q formats, rounding modes, saturation, gemmlowp requantization  
`12` [The Four Models](https://divine-benevolence.github.io/hardware/12_the_four_models) · reference, QM, fixed-point kernel, RTL — compared bit for bit  
`13` [Comparing Models & Random Tensors](https://divine-benevolence.github.io/hardware/13_comparing_models) · layer vs model level, RRMSE, uniform in, Gaussian out

**Proving It Works**

`14` [Simulators, Emulators & Prototypes](https://divine-benevolence.github.io/hardware/14_simulators_and_emulators) · event-driven, Verilator, SystemC, Palladium, HAPS  
`15` [Verification for ML Accelerators](https://divine-benevolence.github.io/hardware/15_verification) · self-checking testbenches, cocotb, coverage, formal

**From Die to System**

`16` [SoC, SiP, Chiplets & CoWoS](https://divine-benevolence.github.io/hardware/16_soc_sip_cowos) · the AP, interposers, HBM4, UCIe, chiplet economics  
`17` [Compiler Mode vs Non-Compiler Mode](https://divine-benevolence.github.io/hardware/17_compiler_modes) · tiling, command streams, register tables — who writes them

**Architecture & Co-design**

`18` [Beyond von Neumann: The Zoo](https://divine-benevolence.github.io/hardware/18_architecture_zoo) · systolic, spatial dataflow, CGRA, PIM, analog CIM, wafer-scale  
`19` [Co-Design: Your Quantizer Is a Hardware Spec](https://divine-benevolence.github.io/hardware/19_codesign) · pricing every quantizer knob in gates, SRAM and cycles

**Instruments**

`P` [The Phrasebook](https://divine-benevolence.github.io/hardware/phrasebook) · 129 meeting terms, each with its nearest ML-world idea  
`L` [The Bench](https://divine-benevolence.github.io/hardware/labs) · all eighteen interactive labs  
`R` [Sources & Further Reading](https://divine-benevolence.github.io/hardware/sources) · every repository, book, paper and standard behind the guide

</details>

---

<details>
<summary><kbd>MACHINE LEARNING</kbd> &nbsp;·&nbsp; 18 chapters &nbsp;<a href="https://divine-benevolence.github.io/machine-learning/">↗</a></summary>
<br>

Statistical learning, ISLP-style — regression and resampling to trees, SVMs and deep nets

**Foundations**

`01` [Introduction](https://divine-benevolence.github.io/machine-learning/01_introduction) · what statistical learning is and the data sets used throughout  
`02` [Statistical Learning](https://divine-benevolence.github.io/machine-learning/02_statistical_learning) · prediction vs inference, bias–variance, flexibility  
`03` [Linear Regression](https://divine-benevolence.github.io/machine-learning/03_linear_regression) · least squares, inference on coefficients, interactions  
`04` [Classification](https://divine-benevolence.github.io/machine-learning/04_classification) · logistic regression, LDA, QDA, naive Bayes, KNN  
`05` [Resampling Methods](https://divine-benevolence.github.io/machine-learning/05_resampling) · cross-validation and the bootstrap

**Beyond Least Squares**

`06` [Model Selection & Regularization](https://divine-benevolence.github.io/machine-learning/06_model_selection) · subset selection, ridge, lasso, PCR, PLS  
`07` [Moving Beyond Linearity](https://divine-benevolence.github.io/machine-learning/07_beyond_linearity) · polynomials, splines, local regression, GAMs  
`08` [Tree-Based Methods](https://divine-benevolence.github.io/machine-learning/08_tree_based_methods) · trees, bagging, random forests, boosting, BART  
`09` [Support Vector Machines](https://divine-benevolence.github.io/machine-learning/09_support_vector_machines) · maximal margin, soft margins, kernels  
`10` [Deep Learning](https://divine-benevolence.github.io/machine-learning/10_deep_learning) · MLPs, CNNs, RNNs, when to use them

**Further Topics**

`11` [Survival Analysis](https://divine-benevolence.github.io/machine-learning/11_survival_analysis) · censoring, Kaplan–Meier, Cox proportional hazards  
`12` [Unsupervised Learning](https://divine-benevolence.github.io/machine-learning/12_unsupervised_learning) · PCA, matrix completion, k-means, hierarchical clustering  
`13` [Multiple Testing](https://divine-benevolence.github.io/machine-learning/13_multiple_testing) · FWER, FDR, Benjamini–Hochberg, permutation tests

**Interactive**

`MAP` [The Concept Map](https://divine-benevolence.github.io/machine-learning/map) · all 134 concepts of statistical learning, one tile each  
`F` [Method Finder](https://divine-benevolence.github.io/machine-learning/finder) · five questions in, a workflow and a ranked shortlist of methods out  
`W` [Workflow Builder](https://divine-benevolence.github.io/machine-learning/workflows) · order the concepts an analysis needs, plus fifteen canonical workflows  
`L` [The Bench](https://divine-benevolence.github.io/machine-learning/labs) · all twenty-one interactive labs  
`I` [Index A–Z](https://divine-benevolence.github.io/machine-learning/glossary) · 300+ terms, each linked to its concept card or chapter

</details>

---

<details>
<summary><kbd>MATHEMATICS</kbd> &nbsp;·&nbsp; 37 chapters &nbsp;<a href="https://divine-benevolence.github.io/math/">↗</a></summary>
<br>

Kreyszig in one-page chapters — and the math behind modern AI

**A · Ordinary Differential Equations**

`01` [First-Order ODEs](https://divine-benevolence.github.io/math/chapters/part-a-odes/01-first-order-odes) · slope fields; the logistic curve is the sigmoid  
`02` [Second-Order Linear ODEs](https://divine-benevolence.github.io/math/chapters/part-a-odes/02-second-order-linear-odes) · springs, RLC circuits; momentum as a damped spring  
`03` [Higher-Order Linear ODEs](https://divine-benevolence.github.io/math/chapters/part-a-odes/03-higher-order-linear-odes) · characteristic roots decide grow, decay or oscillate  
`04` [Systems of ODEs · Phase Plane](https://divine-benevolence.github.io/math/chapters/part-a-odes/04-systems-phase-plane) · trace and determinant classify a system’s fate  
`05` [Series Solutions · Special Functions](https://divine-benevolence.github.io/math/chapters/part-a-odes/05-series-solutions-special-functions) · Legendre and Bessel: drums, antennas  
`06` [Laplace Transforms](https://divine-benevolence.github.io/math/chapters/part-a-odes/06-laplace-transforms) · calculus into algebra; steps, impulses, convolution

**B · Linear Algebra · Vector Calculus**

`07` [Matrices, Vectors & Linear Systems](https://divine-benevolence.github.io/math/chapters/part-b-linear-algebra-vector-calculus/07-linear-algebra-matrices-systems) · rank decides the fate of Ax = b  
`08` [Matrix Eigenvalue Problems](https://divine-benevolence.github.io/math/chapters/part-b-linear-algebra-vector-calculus/08-eigenvalue-problems) · PageRank, PCA, Hessians  
`09` [Grad, Div, Curl](https://divine-benevolence.github.io/math/chapters/part-b-linear-algebra-vector-calculus/09-vector-differential-calculus) · slope, outflow and swirl; backprop computes ∇L  
`10` [Integral Theorems](https://divine-benevolence.github.io/math/chapters/part-b-linear-algebra-vector-calculus/10-vector-integral-calculus) · Green, Gauss and Stokes are one theorem

**C · Fourier Analysis · PDEs**

`11` [Fourier Analysis](https://divine-benevolence.github.io/math/chapters/part-c-fourier-pdes/11-fourier-analysis) · FFT, JPEG, positional encodings  
`12` [Partial Differential Equations](https://divine-benevolence.github.io/math/chapters/part-c-fourier-pdes/12-partial-differential-equations) · waves and heat; heat reappears in diffusion models

**D · Complex Analysis**

`13` [Complex Numbers & Functions](https://divine-benevolence.github.io/math/chapters/part-d-complex-analysis/13-complex-numbers-functions) · multiplication is rotation; Cauchy–Riemann; RoPE  
`14` [Complex Integration](https://divine-benevolence.github.io/math/chapters/part-d-complex-analysis/14-complex-integration) · Cauchy’s formula: the boundary decides the inside  
`15` [Power Series · Taylor Series](https://divine-benevolence.github.io/math/chapters/part-d-complex-analysis/15-power-series-taylor-series) · radius of convergence = distance to the nearest pole  
`16` [Laurent Series · Residues](https://divine-benevolence.github.io/math/chapters/part-d-complex-analysis/16-laurent-series-residue-integration) · hard real integrals by summing residues  
`17` [Conformal Mapping](https://divine-benevolence.github.io/math/chapters/part-d-complex-analysis/17-conformal-mapping) · Joukowski airfoils, Smith charts  
`18` [Potential Theory](https://divine-benevolence.github.io/math/chapters/part-d-complex-analysis/18-complex-analysis-potential-theory) · electrostatics, heat and flow from one potential

**E · Numerics**

`19` [Numerics in General](https://divine-benevolence.github.io/math/chapters/part-e-numerics/19-numerics-in-general) · floating point, Newton, splines; stable softmax  
`20` [Numeric Linear Algebra](https://divine-benevolence.github.io/math/chapters/part-e-numerics/20-numeric-linear-algebra) · LU, condition numbers, least squares, power method  
`21` [Numerics for ODEs & PDEs](https://divine-benevolence.github.io/math/chapters/part-e-numerics/21-numerics-odes-pdes) · stability and stiffness; samplers are ODE solvers

**F · Optimization · Graphs**

`22` [Optimization · Linear Programming](https://divine-benevolence.github.io/math/chapters/part-f-optimization-graphs/22-optimization-linear-programming) · steepest descent zig-zags; LP optima sit at vertices  
`23` [Graphs · Combinatorial Optimization](https://divine-benevolence.github.io/math/chapters/part-f-optimization-graphs/23-graphs-combinatorial-optimization) · Dijkstra, spanning trees, max-flow, Bellman

**G · Probability · Statistics**

`24` [Data Analysis · Probability](https://divine-benevolence.github.io/math/chapters/part-g-probability-statistics/24-data-analysis-probability) · Bayes, distributions, the CLT, initialisation  
`25` [Mathematical Statistics](https://divine-benevolence.github.io/math/chapters/part-g-probability-statistics/25-mathematical-statistics) · estimation, tests, regression; benchmark error bars

**H · Math for AI**

`26` [Matrix Calculus & Autodiff](https://divine-benevolence.github.io/math/chapters/part-h-math-for-ai/26-matrix-calculus-autodiff) · Jacobians; backprop is the chain rule on a graph  
`27` [Optimization for ML](https://divine-benevolence.github.io/math/chapters/part-h-math-for-ai/27-optimization-for-ml) · SGD → Adam, KKT, schedules  
`28` [Information Theory](https://divine-benevolence.github.io/math/chapters/part-h-math-for-ai/28-information-theory) · entropy, KL, perplexity; prediction is compression  
`29` [Bayesian Inference & Monte Carlo](https://divine-benevolence.github.io/math/chapters/part-h-math-for-ai/29-bayesian-inference-sampling) · priors as regularisers, MCMC, variational inference  
`30` [SVD, PCA, Embeddings & LoRA](https://divine-benevolence.github.io/math/chapters/part-h-math-for-ai/30-low-rank-svd-pca) · rotate, stretch, rotate; keep the biggest stretches  
`31` [Neural Networks & Transformers](https://divine-benevolence.github.io/math/chapters/part-h-math-for-ai/31-neural-networks-transformers) · attention, √d scaling, RoPE, scaling laws  
`32` [Number Formats & Quantization](https://divine-benevolence.github.io/math/chapters/part-h-math-for-ai/32-number-formats-quantization) · FP8/FP4/INT4, scales, outliers, GPTQ/AWQ  
`33` [Compression & Efficient Inference](https://divine-benevolence.github.io/math/chapters/part-h-math-for-ai/33-efficient-inference) · roofline, KV cache, speculative decoding  
`34` [Stochastic Processes & Diffusion](https://divine-benevolence.github.io/math/chapters/part-h-math-for-ai/34-stochastic-processes-diffusion) · Brownian motion, Itô; diffusion reverses heat  
`35` [Reinforcement Learning](https://divine-benevolence.github.io/math/chapters/part-h-math-for-ai/35-reinforcement-learning) · Bellman, policy gradients, RLHF/DPO/GRPO  
`36` [Agentic Workflows](https://divine-benevolence.github.io/math/chapters/part-h-math-for-ai/36-agentic-workflows) · reliability as pⁿ, voting, verify-and-retry

**Appendix**

`A3` [Formula Sheet](https://divine-benevolence.github.io/math/chapters/appendix/A3-auxiliary-formulas) · special functions, series, ∇ in curvilinear coordinates

</details>

---

<details>
<summary><kbd>TRAINING</kbd> &nbsp;·&nbsp; 42 chapters &nbsp;<a href="https://divine-benevolence.github.io/training/">↗</a></summary>
<br>

One GPU to ten thousand — the loop, every parallelism, LLM post-training, QAT, QAD, FP4, VLMs and agents

**Orientation**

`00` [The Whole Run on One Page](https://divine-benevolence.github.io/training/00_the_whole_run) · the five-line loop, the knobs that matter, one GPU to thousands

**The Training Loop**

`01` [Anatomy of a Training Step](https://divine-benevolence.github.io/training/01_anatomy_of_a_training_step) · forward, loss, backward, step; train vs eval; accumulation  
`02` [Backpropagation & Autograd](https://divine-benevolence.github.io/training/02_backpropagation_and_autograd) · the chain rule on a graph, reverse mode, a linear layer by hand  
`03` [Loss Functions](https://divine-benevolence.github.io/training/03_loss_functions) · MSE, Huber, stable cross-entropy, label smoothing, focal, z-loss  
`04` [Optimizers](https://divine-benevolence.github.io/training/04_optimizers) · SGD to Muon: momentum, Adam, AdamW, Lion, Shampoo and SOAP  
`05` [Learning-Rate Schedules](https://divine-benevolence.github.io/training/05_learning_rate_schedules) · warmup, cosine, one-cycle, WSD and the LR range test  
`06` [Initialization & Normalization](https://divine-benevolence.github.io/training/06_initialization_and_normalization) · variance through depth, Kaiming, BatchNorm, RMSNorm, pre-norm  
`07` [Regularization & Generalization](https://divine-benevolence.github.io/training/07_regularization) · memorisation, weight decay, dropout, augmentation, Mixup  
`08` [Batch Size & Gradient Noise](https://divine-benevolence.github.io/training/08_batch_size_and_gradient_noise) · the gradient noise scale, the critical batch, LR scaling rules

**One GPU**

`09` [Training a CNN, End to End](https://divine-benevolence.github.io/training/09_cnn_end_to_end) · a complete CIFAR-10 ResNet recipe, run and explained  
`10` [The Input Pipeline](https://divine-benevolence.github.io/training/10_input_pipeline) · DataLoader workers, pinned memory, finding the data stall  
`11` [Mixed Precision Training](https://divine-benevolence.github.io/training/11_mixed_precision) · BF16 and FP16, FP32 master weights, loss scaling  
`12` [Memory: Where the Bytes Go](https://divine-benevolence.github.io/training/12_memory) · 16 bytes per parameter, activations, checkpointing  
`13` [Speed: Profiling, Compiling, MFU](https://divine-benevolence.github.io/training/13_speed_and_profiling) · 6N FLOPs per token, the roofline, torch.compile, MFU  
`14` [Debugging a Training Run](https://divine-benevolence.github.io/training/14_debugging_training) · sanity checks, symptom to cause, loss spikes

**Many GPUs**

`15` [Collective Communication](https://divine-benevolence.github.io/training/15_collective_communication) · all-reduce, all-gather, all-to-all; ring vs tree cost  
`16` [Data Parallelism & DDP](https://divine-benevolence.github.io/training/16_data_parallelism) · replicate, split, average; gradient buckets and overlap  
`17` [ZeRO & FSDP](https://divine-benevolence.github.io/training/17_zero_and_fsdp) · the three ZeRO stages and FSDP2, a sharded optimizer by hand  
`18` [Tensor, Sequence & Context Parallelism](https://divine-benevolence.github.io/training/18_tensor_sequence_context_parallelism) · Megatron TP, sequence parallel, ring attention, Ulysses  
`19` [Pipeline Parallelism](https://divine-benevolence.github.io/training/19_pipeline_parallelism) · the bubble, GPipe vs 1F1B, interleaved and zero-bubble  
`20` [Expert Parallelism & MoE Training](https://divine-benevolence.github.io/training/20_expert_parallelism_and_moe) · routing, load balancing, all-to-all dispatch  
`21` [Composing N-D Parallelism](https://divine-benevolence.github.io/training/21_composing_parallelism) · device meshes; how Llama 3 and DeepSeek-V3 were laid out  
`22` [Checkpointing & Fault Tolerance](https://divine-benevolence.github.io/training/22_checkpointing_and_fault_tolerance) · bit-exact resume, distributed checkpoints, failures at scale

**Training LLMs**

`23` [The LLM Training Lifecycle](https://divine-benevolence.github.io/training/23_llm_training_lifecycle) · from random weights to a deployed assistant, stage by stage  
`24` [Pre-Training at Scale](https://divine-benevolence.github.io/training/24_pretraining_at_scale) · a tiny GPT trained with the real recipe; stability at scale  
`25` [Scaling Laws & Compute Planning](https://divine-benevolence.github.io/training/25_scaling_laws_and_compute) · Kaplan, Chinchilla, over-training, a compute planner  
`26` [Mid-Training & Long Context](https://divine-benevolence.github.io/training/26_mid_training_and_long_context) · annealing on curated data, RoPE scaling, YaRN  
`27` [Supervised Fine-Tuning](https://divine-benevolence.github.io/training/27_supervised_fine_tuning) · chat templates, assistant-only loss, packing  
`28` [Parameter-Efficient Fine-Tuning](https://divine-benevolence.github.io/training/28_peft) · LoRA from first principles, QLoRA and NF4, DoRA  
`29` [Preference Optimization](https://divine-benevolence.github.io/training/29_preference_optimization) · reward models, RLHF with PPO, DPO and its family  
`30` [RL for Reasoning](https://divine-benevolence.github.io/training/30_rl_for_reasoning) · verifiable rewards, GRPO, DAPO, Dr. GRPO, GSPO  
`31` [Distillation for LLMs](https://divine-benevolence.github.io/training/31_distillation_for_llms) · soft targets and T², forward vs reverse KL, on-policy KD

**Training for Deployment**

`32` [Quantization-Aware Training](https://divine-benevolence.github.io/training/32_quantization_aware_training) · fake quant and the STE, LSQ, BN folding, LLM QAT  
`33` [Quantization-Aware Distillation](https://divine-benevolence.github.io/training/33_quantization_aware_distillation) · KL to the BF16 teacher recovers post-trained models  
`34` [Low-Precision Training: FP8 & FP4](https://divine-benevolence.github.io/training/34_low_precision_training) · block scaling, MXFP8, NVFP4, stochastic rounding  
`35` [Sparsity- & Pruning-Aware Training](https://divine-benevolence.github.io/training/35_sparsity_and_pruning_aware_training) · gradual magnitude pruning, 2:4 sparsity, RigL

**Practice & Beyond**

`36` [Hyperparameters, µP & Reproducibility](https://divine-benevolence.github.io/training/36_hyperparameters_and_reproducibility) · search with ASHA, µP transfer, bit-exact resumes  
`37` [Frameworks & the Training Stack](https://divine-benevolence.github.io/training/37_frameworks_and_the_stack) · NCCL to torchtitan, Megatron, DeepSpeed and verl  
`38` [Beyond Supervised Learning](https://divine-benevolence.github.io/training/38_beyond_supervised) · self-supervised, diffusion and flow matching, federated  
`39` [The Frontier & What Comes Next](https://divine-benevolence.github.io/training/39_frontier) · DiLoCo, fault-tolerant training, model merging

**Multimodal & Agents**

`40` [Training Multimodal Models](https://divine-benevolence.github.io/training/40_multimodal_training) · encoder + projector + LLM, staged training, visual tokens, blind baselines  
`41` [Training & Evaluating Agents](https://divine-benevolence.github.io/training/41_agentic_training) · trajectory SFT, multi-turn RL, SWE-bench and τ-bench, pass^k and error bars

</details>

---

<details>
<summary><kbd>REINFORCEMENT LEARNING</kbd> &nbsp;·&nbsp; 49 chapters &nbsp;<a href="https://divine-benevolence.github.io/reinforcement-learning/">↗</a></summary>
<br>

RL from zero for people who train models — the loop, PPO, robots, RLHF, DPO, GRPO and RL for vision

**Pathway · Start here**

`S00` [The Big Picture](https://divine-benevolence.github.io/reinforcement-learning/big_picture) · twenty-five scroll-driven scenes, two of them live: the whole field before any of it  
`MAP` [The Pathway Map](https://divine-benevolence.github.io/reinforcement-learning/pathway) · twenty-one steps in six legs, and a concept map of all 171 ideas, filterable by world

**Pathway A · The loop**

`S01` [The Loop: Learning by Trial and Error](https://divine-benevolence.github.io/reinforcement-learning/p01_the_loop) · agent, environment, action, reward — and how a grade differs from a label  
`S02` [States, Steps & Episodes](https://divine-benevolence.github.io/reinforcement-learning/p02_states_and_episodes) · observations, transitions, episodes, the Markov property and the MDP  
`S03` [Return & Discount: What the Agent Wants](https://divine-benevolence.github.io/reinforcement-learning/p03_return) · the discounted sum of rewards, γ as a horizon, credit assignment  
`S04` [Policies & Value Functions](https://divine-benevolence.github.io/reinforcement-learning/p04_policies_and_values) · π, V(s), Q(s, a) and the advantage

**Pathway B · Solving it with tables**

`S05` [The Bellman Equation & Planning](https://divine-benevolence.github.io/reinforcement-learning/p05_bellman) · value flows backwards; policy and value iteration with a model  
`S06` [Exploration: Bandits](https://divine-benevolence.github.io/reinforcement-learning/p06_exploration) · ε-greedy, UCB and Thompson sampling on slot machines  
`S07` [Learning From Experience: Monte Carlo & TD](https://divine-benevolence.github.io/reinforcement-learning/p07_mc_and_td) · averaging returns versus bootstrapping from the next guess  
`S08` [Q-Learning & SARSA](https://divine-benevolence.github.io/reinforcement-learning/p08_q_learning) · TD on action values, on- and off-policy, a Q-table learned live

**Pathway C · Going deep**

`S09` [Function Approximation](https://divine-benevolence.github.io/reinforcement-learning/p09_function_approximation) · a network instead of a table, semi-gradient TD, the deadly triad  
`S10` [DQN: A CNN Learns Atari](https://divine-benevolence.github.io/reinforcement-learning/p10_dqn) · the Nature CNN, frame stacks, replay buffer and target network  
`S11` [Policy Gradients & REINFORCE](https://divine-benevolence.github.io/reinforcement-learning/p11_policy_gradients) · climb expected return directly; baselines cut the variance  
`S12` [Actor-Critic & GAE](https://divine-benevolence.github.io/reinforcement-learning/p12_actor_critic) · a critic as the baseline, advantages blended with λ  
`S13` [PPO: Small, Safe Policy Steps](https://divine-benevolence.github.io/reinforcement-learning/p13_ppo) · KL, trust regions, the clipped ratio — the workhorse of both worlds

**Pathway D · Robots & control**

`S14` [Continuous Control: DDPG, TD3, SAC](https://divine-benevolence.github.io/reinforcement-learning/p14_continuous_control) · Gaussian policies over joint torques, off-policy actor-critics  
`S15` [Sim-to-Real: Robots in the Real World](https://divine-benevolence.github.io/reinforcement-learning/p15_sim_to_real) · GPU simulation, domain randomisation, teacher–student policies  
`S16` [World Models, Demonstrations & Offline Data](https://divine-benevolence.github.io/reinforcement-learning/p16_models_and_demos) · planning in imagination, behaviour cloning, learning from logs

**Pathway E · Training language models**

`S17` [The LLM as a Policy](https://divine-benevolence.github.io/reinforcement-learning/p17_llms_as_policies) · pre-training, SFT, post-training, and the token-level MDP  
`S18` [Preferences: RLHF & DPO](https://divine-benevolence.github.io/reinforcement-learning/p18_preferences) · Bradley–Terry, reward models, PPO with a KL leash, DPO  
`S19` [GRPO, Verifiable Rewards & Reasoning](https://divine-benevolence.github.io/reinforcement-learning/p19_grpo_reasoning) · group-relative advantages, checkable rewards, how reasoning models emerged

**Pathway F · Vision & the whole picture**

`S20` [RL & Computer Vision](https://divine-benevolence.github.io/reinforcement-learning/p20_rl_and_vision) · RL that sees, RL that trains, shrinks and aligns vision models  
`S21` [Putting It to Work](https://divine-benevolence.github.io/reinforcement-learning/p21_putting_it_to_work) · wrappers, choosing an algorithm, honest seeds, and your two recipes

**Foundations**

`01` [What RL Is — and Isn’t](https://divine-benevolence.github.io/reinforcement-learning/01_what_rl_is) · sequential decisions from evaluative, delayed feedback  
`02` [MDPs, Returns & Value Functions](https://divine-benevolence.github.io/reinforcement-learning/02_mdps_and_values) · the formal language, reward design, Bellman equations  
`03` [Dynamic Programming: Planning With a Model](https://divine-benevolence.github.io/reinforcement-learning/03_dynamic_programming) · policy and value iteration, and why they converge  
`04` [Bandits & Exploration](https://divine-benevolence.github.io/reinforcement-learning/04_bandits_and_exploration) · ε-greedy, UCB from Hoeffding, Thompson sampling, regret  
`05` [Monte Carlo, TD & Eligibility Traces](https://divine-benevolence.github.io/reinforcement-learning/05_mc_and_td) · MC control, TD(0), n-step returns, TD(λ)  
`06` [Q-Learning, SARSA & Off-Policy Learning](https://divine-benevolence.github.io/reinforcement-learning/06_q_learning) · three targets for one update, cliff walking, double Q-learning

**Deep RL**

`07` [Deep Q-Networks](https://divine-benevolence.github.io/reinforcement-learning/07_dqn) · the deadly triad, DQN line by line, Double, Dueling, PER, Rainbow  
`08` [Policy Gradients in Depth](https://divine-benevolence.github.io/reinforcement-learning/08_policy_gradients) · the log-derivative trick, the theorem, baselines, natural gradients  
`09` [Actor-Critic, A2C & GAE](https://divine-benevolence.github.io/reinforcement-learning/09_actor_critic) · vectorised environments, the combined loss, termination vs truncation  
`10` [PPO in Depth](https://divine-benevolence.github.io/reinforcement-learning/10_ppo) · TRPO, the clip, the 37 implementation details that matter

**Robots & Control**

`11` [Continuous Control: DDPG, TD3 & SAC](https://divine-benevolence.github.io/reinforcement-learning/11_continuous_control) · tanh squashing, twin critics, maximum entropy  
`12` [World Models, Imitation & Offline RL](https://divine-benevolence.github.io/reinforcement-learning/12_models_imitation_offline) · Dyna, MPC, Dreamer; DAgger, diffusion policies; CQL and IQL  
`13` [Robot Learning & Sim-to-Real](https://divine-benevolence.github.io/reinforcement-learning/13_robot_learning) · the robot RL stack, locomotion rewards, GPU simulation, domain randomisation

**Training Language Models**

`14` [How LLMs Are Trained — and Where RL Fits](https://divine-benevolence.github.io/reinforcement-learning/14_llm_training) · pre-training to RLVR and distillation, and what each stage buys  
`15` [Reward Models & RLHF](https://divine-benevolence.github.io/reinforcement-learning/15_rlhf) · preference data, Bradley–Terry, PPO for LLMs, reward hacking  
`16` [DPO & Direct Alignment](https://divine-benevolence.github.io/reinforcement-learning/16_dpo) · the derivation, the implicit reward, IPO, KTO, SimPO, ORPO  
`17` [GRPO, RLVR & Reasoning Models](https://divine-benevolence.github.io/reinforcement-learning/17_grpo_reasoning) · the objective term by term, Dr. GRPO, DAPO, R1 and its failure modes  
`18` [Hands-On: Post-Train a Small Language Model](https://divine-benevolence.github.io/reinforcement-learning/18_post_train_small_lm) · eval harness, rewards, SFT, DPO and GRPO with TRL on one GPU

**Computer Vision**

`19` [RL From Pixels: CNNs Inside Agents](https://divine-benevolence.github.io/reinforcement-learning/19_rl_from_pixels) · frame pipelines, the Nature and IMPALA encoders, DrQ, pretrained eyes  
`20` [RL for Vision Models: Train, Compress, Align](https://divine-benevolence.github.io/reinforcement-learning/20_rl_for_vision_models) · metric rewards, SCST, AMC and HAQ, DDPO, GRPO for VLMs

**The Whole Picture**

`21` [The Algorithm Atlas](https://divine-benevolence.github.io/reinforcement-learning/21_algorithm_atlas) · every algorithm as a fix for the last one, and how to choose  
`22` [Debugging RL & Reporting It Honestly](https://divine-benevolence.github.io/reinforcement-learning/22_debugging_rl) · probe environments, silent bugs, seeds, IQM and zero-signal prompts  
`K` [Reinforcement Learning, Told to a Child](https://divine-benevolence.github.io/reinforcement-learning/told_to_a_child) · the whole subject in two paragraphs, then mapped to the real names

**Instruments**

`P` [The Phrasebook](https://divine-benevolence.github.io/reinforcement-learning/phrasebook) · 171 terms, each with how it is said, what it means and its ML twin  
`L` [The Bench](https://divine-benevolence.github.io/reinforcement-learning/labs) · all fifteen interactive labs  
`R` [Sources & Further Reading](https://divine-benevolence.github.io/reinforcement-learning/sources) · every repository, book, paper and tool behind the guide

</details>

---

## In Progress

- **HuggingFace** · The Hub, Transformers, Datasets and the HF toolchain
- **JAX Essentials** · JAX, XLA and functional numerical computing
- **Networking** · Static IPs, multi-GPU fabrics, DGX Spark QSFP setup
- **Export** · Model lowering 101
- **Arithmetics** · Arithmetics 101
- **Apple** · Apple 101
- **Books** · Books 101

## Apps

- **[Mojo](https://divine-benevolence.github.io/fitness/)** · Follow-along 10 and 20 minute workouts led by a live 3D coach, plus vegetarian nutrition, breathing and sleep
- **[AI Timeline](https://divine-benevolence.github.io/timeline/)** · Every thread that led here — 370 moments across nine dimensions, from Bayes to agent swarms, in five ways to read
- **[No Sleep](https://divine-benevolence.github.io/nosleep/)** · Keeps a screen or laptop awake behind a slow field of drifting dots — nothing on screen, burn-in protection for OLED
- **[Daybreak](https://github.com/divine-benevolence/daybreak)** · Your Claude usage in the Mac menu bar, and a ping the moment the limit resets — free and open source

*In development*

- **Stock Notes** · A personal stock tracker that runs locally — your watchlist, your notes, your layout. Coming soon.

## Blogs

Essays, on two shelves. On the site they sit as album covers drawn by the page, with search, the two shelves and an archive by year and month.

**Technical**

- **[Superpowers: How To](https://divine-benevolence.github.io/blog/superpowers-how-to/)** · A safety card for nineteen things AI models have learned to do, from reading postcodes to Skydive: what goes in, what comes out, and the tensor shapes in between, in figures you can play with
- **[Einsum, Visualized](https://divine-benevolence.github.io/blog/einsum-visualized/)** · One string for a dot product, a 1×1 convolution or a whole attention layer: einsum in 3D, from Einstein’s 1916 shorthand to the GEMM it becomes under the hood
- **[Equations That Changed the World](https://divine-benevolence.github.io/blog/equations-that-changed-the-world/)** · Seventeen lines of maths, from Pythagoras to chaos theory: what each one says, and what it set in motion

**Leisure**

- **[The Road to Doomsday](https://divine-benevolence.github.io/blog/road-to-doomsday/)** · Every Marvel film from Iron Man to Avengers: Doomsday, in order, retold as one long comic book, for anyone who stopped watching after Age of Ultron
- **[Harry Potter, Year by Year](https://divine-benevolence.github.io/blog/harry-potter-year-by-year/)** · All eight films as front pages of the Daily Prophet: who matters, the seven Horcruxes, the Hallows and Snape’s story in order, before HBO starts again on Christmas Day

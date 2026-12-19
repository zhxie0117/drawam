<h1 align="center">DRAWAM</h1>
<p align="center"><strong>From States to Transitions: Revisiting Representation Alignment in World-Action Models</strong></p>

<p align="center">
  <a href="https://arxiv.org/abs/2612.24271"><img alt="arXiv 2612.24271" src="https://img.shields.io/badge/arXiv-2612.24271-B31B1B?style=flat-square"></a>
  <a href="https://zhxie0117.github.io/drawam/"><img alt="Project page" src="https://img.shields.io/badge/Project-Website-6548CE?style=flat-square"></a>
  <a href="https://zhxie0117.github.io/drawam/#film"><img alt="Two-minute video" src="https://img.shields.io/badge/Video-02%3A00-2563AE?style=flat-square"></a>
  <a href="#citation"><img alt="Citation" src="https://img.shields.io/badge/Cite-BibTeX-20304D?style=flat-square"></a>
</p>

<p align="center">
  Zhihao Xie*, Yuanhao Wang*, Jingxin Wang, Yuxin Cheng, Ziyang Ye, Haobo Li, Yanzhe Wu,<br>
  Boyao Han, Evelyn Zhang, Junchao Huang, Junfeng Wu, Xinting Hu, Li Jiang†<br>
  <sub>* Equal contribution &nbsp; · &nbsp; † Corresponding author</sub>
</p>

![DRAWAM overview showing the transition teacher, alignment targets and LIBERO results](drawam-overview.png)

**Is the gripper reaching for the cup or pulling away?** A single frame can show where the gripper is. A pair of frames reveals the direction of motion. DRAWAM uses this change to supervise the action stream of a world-action model. On LIBERO-Plus, it improves average success from **74.0% to 83.7%** across seven types of distribution shift.

[Read the paper](https://arxiv.org/abs/2612.24271) · [Explore the method](https://zhxie0117.github.io/drawam/#method) · [Watch the video](https://zhxie0117.github.io/drawam/#film)

## How it works

![Training architecture showing video prediction, UniLAM supervision and learnable action queries](drawam-architecture.png)

1. **Learn the transition.** UniLAM combines semantic features from DINOv3 and geometric features from Depth Anything 3 into one 32-dimensional code. Given the current features, two decoders use that code to reconstruct the corresponding future features.
2. **Align the action stream.** During policy training, learnable queries interact with action tokens and predict the frozen teacher's code for each time interval and camera view.
3. **Deploy the policy.** The policy keeps the queries and generates actions from the current observations, instruction and robot state. It needs neither future frames nor the teacher at inference.

## Results

Success rates are percentages. Gains are in percentage points (pp). See [Tables 1–4](https://arxiv.org/pdf/2612.24271#page=9) for the evaluation protocols.

| Evaluation | Backbone | Baseline | + DRAWAM | Gain |
|:--|:--|--:|--:|--:|
| LIBERO | Fast-WAM-Joint | 98.0 | **98.7** | +0.7 |
| LIBERO-Plus | Fast-WAM-Joint | 74.0 | **83.7** | +9.7 |
| RoboTwin 2.0 · Clean → Random | Fast-WAM | 1.9 | **3.6** | +1.7 |
| RoboTwin 2.0 · Clean → Random | LingBot-VA | 29.8 | **37.4** | +7.6 |
| Real robot · Lighting | Fast-WAM-Joint | 54.2 | **81.7** | +27.5 |
| Real robot · Texture | Fast-WAM-Joint | 51.7 | **81.7** | +30.0 |

Each real-robot average includes the normal condition and two visual shifts. On LIBERO-Plus, the largest gains come from image noise (+19.8 pp) and background changes (+16.2 pp).

## Code

The training and evaluation code will be released in this repository.

## Citation

If you use DRAWAM in your research, please cite our [paper](https://arxiv.org/abs/2612.24271).

```bibtex
@misc{xie2026drawam,
  title         = {{From States to Transitions: Revisiting Representation Alignment in World-Action Models}},
  author        = {Xie, Zhihao and Wang, Yuanhao and Wang, Jingxin and
                   Cheng, Yuxin and Ye, Ziyang and Li, Haobo and
                   Wu, Yanzhe and Han, Boyao and Zhang, Evelyn and
                   Huang, Junchao and Wu, Junfeng and Hu, Xinting and Jiang, Li},
  year          = {2026},
  eprint        = {2612.24271},
  archivePrefix = {arXiv},
  primaryClass  = {cs.RO},
  url           = {https://arxiv.org/abs/2612.24271}
}
```

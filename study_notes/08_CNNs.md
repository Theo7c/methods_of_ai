# Day 8 — Convolutional Neural Networks (CNNs) (Lecture 8)

**SEMT20003 Lecture 8** | **Examinable:** Yes | **Estimated Study Time:** 3–4 hours

**Course Materials:** [Lecture8_CNN.pdf](../course_materials/08_CNNs/Lecture8_CNN.pdf) | [exercises9-convolutional-neural-networks.pdf](../course_materials/08_CNNs/exercises9-convolutional-neural-networks.pdf) | [exercises9-convolutional-neural-networks_solution.pdf](../course_materials/08_CNNs/exercises9-convolutional-neural-networks_solution.pdf)

---

## 1. Zero-Prerequisite Intuition: Why CNNs Beat MLPs on Images

A modest $128 \times 128$ RGB image has $3 \times 128 \times 128 = 49{,}152$ numbers. Connecting that directly to an MLP hidden layer of $1{,}000$ units requires $49{,}152 \times 1000 + 1000 \approx 49.2\text{ million}$ parameters in the **first layer alone**!

MLPs struggle on images for four reasons:
1. **Parameter explosion:** Huge risk of overfitting and massive memory cost.
2. **Destroys 2D geometry:** Flattening into a 1D vector throws away which pixels are neighbors.
3. **No weight sharing:** A vertical-edge detector learned in the top-left corner has to be re-learned separately at every other pixel.
4. **Mixes channels immediately:** RGB channels are summed together at the very first layer.

A **Convolutional Neural Network (CNN)** fixes this with two core ideas:
- **Local connectivity:** Each neuron only looks at a tiny $k \times k$ patch (e.g., $3 \times 3$).
- **Weight sharing:** The **same** $k \times k$ filter (kernel) slides across the entire image! This gives **translation equivariance** (shifting the input object shifts its feature map by the same amount).

```text
  Input Image (N, C_in, H, W)
        |
        v  [Conv2d + BatchNorm2d + ReLU]  -> extracts local features
        |
        v  [MaxPool2d / AvgPool2d]        -> shrinks H, W (0 params!)
        |
        v  [Flatten / AdaptiveAvgPool2d]  -> (N, features)
        |
        v  [Linear]                       -> class logits (N, C_classes)
```

---

## 2. 2D Convolution, Padding, Stride & Output Dimension Formula

### Single-Channel 2D Convolution
A kernel $K$ of size $k \times k$ slides across input $I$ with **stride** $S$ and **padding** $p$ (zeros added around the border):
$$O_{i,j} = \sum_{m=0}^{k-1}\sum_{n=0}^{k-1} I_{iS + m,\, jS + n} \cdot K_{m,n} + b$$

### Output Spatial Dimension Formula (Memorize This!)
For input height $H_{\text{in}}$ (and width $W_{\text{in}}$), kernel size $k$, padding $p$, and stride $S$:
$$H_{\text{out}} = \left\lfloor \frac{H_{\text{in}} + 2p - k}{S} \right\rfloor + 1, \qquad W_{\text{out}} = \left\lfloor \frac{W_{\text{in}} + 2p - k}{S} \right\rfloor + 1$$
- **Same-size padding** (for $S=1$ and odd $k$): choose $p = \frac{k - 1}{2}$ (so $p=1$ for $3\times 3$, $p=2$ for $5\times 5$).
- This **exact same formula** applies to both **`nn.Conv2d`** and **Pooling** (`nn.MaxPool2d`, `nn.AvgPool2d`)!

### Multi-Channel Shapes & Parameter Count
- PyTorch image batch shape: **`(N, C, H, W)`** (Batch, Channels, Height, Width).
- `nn.Conv2d(C_in, C_out, kernel_size=k, stride=S, padding=p)`:
  - Weight tensor shape: `(C_out, C_in, k, k)`
  - Bias tensor shape: `(C_out,)`
  - **Trainable parameters:**
    $$\text{Params} = C_{\text{out}}(C_{\text{in}} k^2 + 1) \qquad (\text{or } C_{\text{out}} C_{\text{in}} k^2 \text{ if } \texttt{bias=False})$$
- **Important:** Convolution is still a **linear** operation, so we always follow it with a nonlinearity (e.g., ReLU).

---

## 3. Pooling Layers & Standard CNN Pipeline Order

### Comparison: `Conv2d` vs. Pooling (`MaxPool2d` / `AvgPool2d`)

| Property | `nn.Conv2d` | `nn.MaxPool2d` / `nn.AvgPool2d` |
|---|---|---|
| **Learnable parameters** | $C_{\text{out}}(C_{\text{in}} k^2 + 1)$ | **0** (fixed operation!) |
| **Channel mixing** | Combines all $C_{\text{in}}$ channels into $C_{\text{out}}$ | Operates **independently per channel** ($C_{\text{out}} = C_{\text{in}}$) |
| **Default stride** | `stride=1` | `stride=kernel_size` (e.g., $2\times 2$ halves $H, W$) |
| **Output size formula** | $\lfloor(H_{\text{in}} + 2p - k)/S\rfloor + 1$ | $\lfloor(H_{\text{in}} + 2p - k)/S\rfloor + 1$ |

- **Global Average Pooling (`nn.AdaptiveAvgPool2d(1)`):** Averages each $C \times H \times W$ feature map down to $C \times 1 \times 1$, allowing the CNN to accept **any** input image resolution before the final `Linear` layer!

### Standard CNN Pipeline Order (Exam Part I Favorite!)
1. **Convolutional layer** (`Conv2d` + `BatchNorm2d` + `ReLU`) — extracts spatial features.
2. **Pooling layer** (`MaxPool2d`) — downsamples spatial resolution (**Conv comes BEFORE Pooling**).
3. *(Repeat Conv + Pool blocks: spatial size $H, W$ shrinks, channel count $C$ grows.)*
4. **Flattening** (`nn.Flatten()` or `AdaptiveAvgPool2d(1)`) — converts 3D $(C, H, W)$ into 1D vector **after** pooling.
5. **Dense classifier (`nn.Linear`)** — **always last**, outputs raw class logits.

---

## 4. Data Augmentation, BatchNorm & ResNets

### Data Augmentation
Apply random transforms (flips, crops, color jitter) **only to the training set** (`train_tf`), **never** to the test set (`test_tf = T.ToTensor()`). Only use **label-preserving** transforms (flipping a cat horizontally is still a cat; rotating digit `6` by $180^\circ$ turns it into `9`!).

### Batch Normalization (`nn.BatchNorm2d`)
Normalizes each channel $c$ across the minibatch $N$ and spatial positions $H \times W$:
$$\mu_c = \frac{1}{NHW}\sum_{i,x,y}\text{in}_{i,c,x,y}, \qquad \sigma_c^2 = \frac{1}{NHW}\sum_{i,x,y}(\text{in}_{i,c,x,y} - \mu_c)^2$$
$$\text{out}_{i,c,x,y} = \gamma_c \frac{\text{in}_{i,c,x,y} - \mu_c}{\sqrt{\sigma_c^2 + \epsilon}} + \beta_c$$
- **Block order:** `Conv2d(..., bias=False)` $\to$ `BatchNorm2d` $\to$ `ReLU`. (`Conv2d` needs no bias because $\beta_c$ already shifts!)
- **Train vs. Eval:** `model.train()` uses minibatch $\mu_c, \sigma_c^2$ and updates running averages; `model.eval()` uses the frozen running averages.

### Residual Networks (ResNets)
Plain very deep CNNs suffer from the **degradation problem**: adding more layers causes *training* error to go **up** (an optimization failure, NOT overfitting!).
A **Residual Block** learns the residual $F(\mathbf{x}) = H(\mathbf{x}) - \mathbf{x}$ and outputs $\mathbf{y} = F(\mathbf{x}) + \mathbf{x}$:
$$\frac{\partial \mathcal{L}}{\partial \mathbf{x}} = \frac{\partial \mathcal{L}}{\partial \mathbf{y}}\left(1 + \frac{\partial F}{\partial \mathbf{x}}\right)$$
The "$+1$" creates a **gradient highway** straight back to earlier layers! When shapes change (e.g., stride 2 halves $H, W$ or channels double), the skip connection uses a $1 \times 1$ convolution with stride 2 to match shapes.

---

## 5. Complete Worked Numerical Examples

### Worked Example 1: Tracing Tensor Shapes & Parameters Through a CNN
Input batch: `(32, 3, 32, 32)` (32 CIFAR-10 RGB images).
1. `Conv2d(3, 16, kernel_size=3, stride=1, padding=1)`:
   - $H_{\text{out}} = \lfloor(32 + 2(1) - 3)/1\rfloor + 1 = 32$. Shape: `(32, 16, 32, 32)`.
   - Params: $16 \times (3 \times 3^2 + 1) = 16 \times 28 = 448$.
2. `MaxPool2d(kernel_size=2, stride=2)`:
   - $H_{\text{out}} = \lfloor(32 + 0 - 2)/2\rfloor + 1 = 16$. Shape: `(32, 16, 16, 16)`.
   - Params: **0**.
3. `Conv2d(16, 32, kernel_size=5, stride=1, padding=0)`:
   - $H_{\text{out}} = \lfloor(16 + 0 - 5)/1\rfloor + 1 = 12$. Shape: `(32, 32, 12, 12)`.
   - Params: $32 \times (16 \times 5^2 + 1) = 32 \times 401 = 12{,}832$.
4. `Flatten()` $\to$ `(32, 32 * 12 * 12)` = `(32, 4608)`.
5. `Linear(4608, 10)` $\to$ `(32, 10)`. Params: $10 \times (4608 + 1) = 46{,}090$.

### Worked Example 2: Hand 2D Convolution ($3\times 3$ on $4\times 4$, $p=0, S=1$)
Let $I = \begin{pmatrix} 1 & 2 & 0 & 1 \\ 0 & 1 & 3 & 2 \\ 2 & 1 & 0 & 1 \\ 1 & 0 & 2 & 1 \end{pmatrix}$ and $K = \begin{pmatrix} 1 & 0 & -1 \\ 1 & 0 & -1 \\ 1 & 0 & -1 \end{pmatrix}$ (vertical edge detector), bias $b = 0$.
Output size: $\lfloor(4 - 3)/1\rfloor + 1 = 2 \times 2$:
- $O_{0,0}$ (top-left $3\times 3$): $(1+0+2) - (0+3+0) = 3 - 3 = 0$
- $O_{0,1}$ (top-right $3\times 3$): $(2+1+1) - (1+2+1) = 4 - 4 = 0$
- $O_{1,0}$ (bottom-left $3\times 3$): $(0+2+1) - (3+0+2) = 3 - 5 = -2$
- $O_{1,1}$ (bottom-right $3\times 3$): $(1+1+0) - (2+1+1) = 2 - 4 = -2$
Result: $O = \begin{pmatrix} 0 & 0 \\ -2 & -2 \end{pmatrix}$.

---

## 6. Runnable PyTorch Examples

### Example A: Verifying CNN Shape Trace & Parameter Counts (Worked Example 1)
```python
import torch as t
import torch.nn as nn

layers = [
    nn.Conv2d(3, 16, kernel_size=3, stride=1, padding=1),
    nn.ReLU(),
    nn.MaxPool2d(kernel_size=2, stride=2),
    nn.Conv2d(16, 32, kernel_size=5, stride=1, padding=0),
    nn.ReLU(),
    nn.Flatten(),
    nn.Linear(32 * 12 * 12, 10),
]
cnn = nn.Sequential(*layers)

x = t.randn(32, 3, 32, 32)
for i, layer in enumerate(layers):
    x = layer(x)
    print(f"After layer {i} ({layer.__class__.__name__:10s}): {tuple(x.shape)}")

print("Total trainable params:", sum(p.numel() for p in cnn.parameters()))
```

### Example B: Conv2d + BatchNorm2d + ResNet Skip Connection
```python
import torch as t
import torch.nn as nn
import torch.nn.functional as F

class ResBlock(nn.Module):
    def __init__(self, channels):
        super().__init__()
        self.conv1 = nn.Conv2d(channels, channels, kernel_size=3, padding=1, bias=False)
        self.bn1 = nn.BatchNorm2d(channels)
        self.conv2 = nn.Conv2d(channels, channels, kernel_size=3, padding=1, bias=False)
        self.bn2 = nn.BatchNorm2d(channels)

    def forward(self, x):
        out = F.relu(self.bn1(self.conv1(x)))
        out = self.bn2(self.conv2(out))
        return F.relu(out + x)   # residual skip connection!

block = ResBlock(8)
x = t.randn(4, 8, 16, 16)
print("ResBlock output shape:", block(x).shape)
print("Params (no Conv bias before BN):", sum(p.numel() for p in block.parameters()))
```

---

## 7. Common Exam Traps & Self-Check Checklist

- **Trap 1 — `MaxPool2d` parameters:** Pooling has **0** learnable parameters! Do not add $C k^2$ to parameter counts for pooling layers.
- **Trap 2 — `Conv2d` default stride vs `MaxPool2d` default stride:** `Conv2d` defaults to `stride=1`; `MaxPool2d(k)` defaults to `stride=k`.
- **Trap 3 — Forgetting `+ 1` or floor `⌊ ⌋` in $H_{\text{out}}$:** $\left\lfloor \frac{H_{\text{in}} + 2p - k}{S} \right\rfloor + 1$ always rounds down and adds 1.
- **Trap 4 — ResNet purpose:** Skip connections solve the **degradation problem** (optimization of very deep networks), NOT overfitting.

**Self-Check:**
- [ ] Can I trace `(N, C, H, W)` shapes and parameter counts through a multi-layer CNN?
- [ ] Can I compute a $3\times 3$ 2D convolution output matrix by hand?
- [ ] Can I state the exact CNN pipeline order and why `bias=False` is used before `BatchNorm2d`?

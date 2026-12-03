# Day 5 — Neural Networks & PyTorch Training Loop (Lecture 5)

**SEMT20003 Lecture 5** | **Examinable:** Yes | **Estimated Study Time:** 3–4 hours

**Course Materials:** [lecture5-nn.pdf](../course_materials/05_Neural_Networks/lecture5-nn.pdf) | [exercises5-pytorch-nn.pdf](../course_materials/05_Neural_Networks/exercises5-pytorch-nn.pdf) | [exercises5-pytorch-nn_solution_hints.pdf](../course_materials/05_Neural_Networks/exercises5-pytorch-nn_solution_hints.pdf) | [lecture_5_lab.ipynb](../course_materials/05_Neural_Networks/lecture_5_lab.ipynb) | [lecture_5_lab_mnist.ipynb](../course_materials/05_Neural_Networks/lecture_5_lab_mnist.ipynb) | [6_2_nns_for_mnist.ipynb](../course_materials/05_Neural_Networks/6_2_nns_for_mnist.ipynb)

---

## 1. Zero-Prerequisite Intuition: From Straight Lines to Folding Space

Linear regression (Day 1) and logistic regression (Day 2) can only draw **one** straight line or flat hyperplane. What if your data forms a curve, a circle, or a spiral that no single straight line can separate?

A **Multilayer Perceptron (MLP)** (also called a feedforward neural network) solves this by stacking multiple simple linear layers separated by **nonlinear activation functions** such as **ReLU** (Rectified Linear Unit):
$$\text{ReLU}(z) = \max(0, z) = \begin{cases} 0 & z < 0 \\ z & z \ge 0 \end{cases}$$

Think of each ReLU hidden unit as a **hinge** (or **joint**) that bends a flat line at one point. Combining many hinges lets the network approximate any wiggly curve!

```text
  Input x ---> [ Linear W0, b0 ] ---> [ ReLU ] ---> [ Linear W1, b1 ] ---> Output y_hat
               (shifts/scales)       (bends at 0)   (combines hinges)
```

### Why Nonlinearities Are Mandatory (Linear Layer Collapse!)
What happens if we stack two linear layers *without* a nonlinear activation in between?
$$\mathbf{y} = \mathbf{W}_1(\mathbf{W}_0 \mathbf{x} + \mathbf{b}_0) + \mathbf{b}_1 = (\mathbf{W}_1 \mathbf{W}_0)\mathbf{x} + (\mathbf{W}_1 \mathbf{b}_0 + \mathbf{b}_1) = \tilde{\mathbf{W}}\mathbf{x} + \tilde{\mathbf{b}}$$
It **collapses algebraically into a single linear layer**! A 100-layer network without activations has the exact same expressive power as a 1-layer linear model.

---

## 2. Piecewise-Linear Geometry, Shallow vs. Deep & Universal Approximation

### ReLU Joints & Linear Regions (1D Input)
For a 1D input $x \in \mathbb{R}$ feeding into a hidden layer of $H$ ReLU units:
$$h_i(x) = \text{ReLU}(w_{i0} + w_{i1}x)$$
Each unit $i$ turns from $0$ to active at its **joint** $x_i^* = -w_{i0}/w_{i1}$.
- $H$ distinct joints cut the real line into **$H + 1$ linear regions** (e.g., $3$ hidden ReLU units $\implies$ up to $4$ straight-line segments).
- A **shallow** (1-hidden-layer) network creates at most $H + 1$ linear regions.
- A **deep** ($>1$-hidden-layer) network composes bends on top of bends ("folding space"), creating **exponentially many** linear regions per parameter!

### Shallow vs. Deep Networks & Universal Approximation

| Property | Shallow Network (1 Hidden Layer) | Deep Network ($\ge 2$ Hidden Layers) |
|---|---|---|
| **Expressive capacity** | **Universal Approximation Theorem:** can approximate any continuous function on a bounded domain given enough units | Also universal, and exponentially more parameter-efficient on compositional tasks |
| **Linear regions (1D, $H$ units)** | Up to $H + 1$ | Up to $2^L$ scaling with depth $L$ |
| **Caveat** | Existence theorem only—does NOT guarantee GD will find the weights or generalize! | Harder to optimize without ReLU, Adam, BatchNorm, or skip connections |

---

## 3. Matrix Form, Shapes & Parameter Counting

Using SEMT20003 Lecture 5 / Exercise 5 notation for a network with layer widths $D_0, D_1, \dots, D_K$ (where $D_0$ is the input dimension and $D_K$ is the output dimension):
$$\mathbf{h}^{(\ell)} = a\big(\mathbf{W}_{\ell-1}\mathbf{h}^{(\ell-1)} + \mathbf{b}_{\ell-1}\big), \qquad \mathbf{y} = \mathbf{W}_{K-1}\mathbf{h}^{(K-1)} + \mathbf{b}_{K-1}$$
where $\mathbf{h}^{(0)} = \mathbf{x}$ and $a(\cdot)$ is the activation (applied to hidden layers, **not** the final output logits).

- **Weight matrix shape:** $\mathbf{W}_{\ell-1} \in \mathbb{R}^{D_\ell \times D_{\ell-1}}$ (`out_features × in_features`)
- **Bias vector shape:** $\mathbf{b}_{\ell-1} \in \mathbb{R}^{D_\ell}$ (`out_features`)
- **Trainable parameters in layer $\ell$:**
  $$\text{Params}(\ell) = D_{\ell-1} \times D_\ell + D_\ell = D_\ell (D_{\ell-1} + 1)$$

**Note on PyTorch `nn.Linear(in_features, out_features)`:**
PyTorch stores `.weight` with shape `(out_features, in_features)` and `.bias` with shape `(out_features,)`. When given a batched input `X` of shape `(N, in_features)`, it computes `X @ weight.T + bias` $\to$ `(N, out_features)`.

---

## 4. PyTorch `nn.Module`, Batching & The 5-Step Training Loop

Every neural network in PyTorch subclasses `nn.Module`:
1. In `__init__(self)`: call `super().__init__()` first, then register all layers (`nn.Linear`, etc.).
2. In `forward(self, x)`: wire the layers and activations together, returning **raw logits** (no `Softmax` at the end if using `nn.CrossEntropyLoss()`!).
3. **Batching:** PyTorch layers always expect the **batch dimension first**: `(N, D_in)`.
   - Single sample of shape `(5,)`: use `x.unsqueeze(0)` $\to$ `(1, 5)`.
   - Image batch of shape `(N, 1, 28, 28)` (MNIST): flatten with `x.view(x.size(0), -1)` or `nn.Flatten()` $\to$ `(N, 784)`.

### The Sacred 5-Step Training Loop
```text
for x, y in train_loader:
    optimizer.zero_grad()        # 1. Clear old .grad (PyTorch accumulates by default!)
    logits = model(x)            # 2. Forward pass -> raw logits
    loss = criterion(logits, y)  # 3. Compute scalar loss
    loss.backward()              # 4. Backprop: populate param.grad
    optimizer.step()             # 5. Update weights using param.grad
```

### Training vs. Evaluation Mode (`model.train()` vs `model.eval()`)
- Before validation/testing: call `model.eval()` (disables Dropout randomness and freezes BatchNorm running stats) AND wrap inference in `with torch.no_grad():` (disables autograd graph building, saving memory and time).
- Before resuming training: call `model.train()`.

---

## 5. Complete Worked Numerical Examples

### Worked Example 1: Parameter Counting (Exercise 5.7)
An MLP has layer widths $D_0 = 3, D_1 = 5, D_2 = 4, D_3 = 2$ (all with biases).
- **Layer $0 \to 1$ (`nn.Linear(3, 5)`):** $5 \times (3 + 1) = 15 + 5 = 20$ parameters.
- **Layer $1 \to 2$ (`nn.Linear(5, 4)`):** $4 \times (5 + 1) = 20 + 4 = 24$ parameters.
- **Layer $2 \to 3$ (`nn.Linear(4, 2)`):** $2 \times (4 + 1) = 8 + 2 = 10$ parameters.
- **Total trainable parameters:** $20 + 24 + 10 = 54$.

### Worked Example 2: Forward Pass Through a 1-Hidden-Layer ReLU MLP
Let $\mathbf{x} = \begin{pmatrix} 1 \\ -2 \end{pmatrix}$, $\mathbf{W}_0 = \begin{pmatrix} 2 & 1 \\ -1 & -1 \end{pmatrix}$, $\mathbf{b}_0 = \begin{pmatrix} 0 \\ 0 \end{pmatrix}$, $\mathbf{W}_1 = \begin{pmatrix} 3 & -2 \end{pmatrix}$, $b_1 = 1$.
1. **Hidden pre-activation:** $\mathbf{z}^{(1)} = \mathbf{W}_0 \mathbf{x} + \mathbf{b}_0 = \begin{pmatrix} 2(1) + 1(-2) \\ -1(1) - 1(-2) \end{pmatrix} = \begin{pmatrix} 0 \\ 1 \end{pmatrix}$.
2. **ReLU activation:** $\mathbf{h}^{(1)} = \text{ReLU}\begin{pmatrix} 0 \\ 1 \end{pmatrix} = \begin{pmatrix} 0 \\ 1 \end{pmatrix}$.
3. **Output (no activation on output):** $y = \mathbf{W}_1 \mathbf{h}^{(1)} + b_1 = 3(0) + (-2)(1) + 1 = -1$.

---

## 6. Runnable PyTorch Examples

### Example A: Parameter Counting & Shapes on an `nn.Module`
```python
import torch as t
import torch.nn as nn
import torch.nn.functional as F

class MLP(nn.Module):
    def __init__(self):
        super().__init__()
        self.fc1 = nn.Linear(3, 5)
        self.fc2 = nn.Linear(5, 4)
        self.fc3 = nn.Linear(4, 2)

    def forward(self, x):
        x = F.relu(self.fc1(x))
        x = F.relu(self.fc2(x))
        return self.fc3(x)

model = MLP()
total_params = sum(p.numel() for p in model.parameters())
print("fc1.weight shape:", model.fc1.weight.shape, "| fc1.bias shape:", model.fc1.bias.shape)
print("Total trainable parameters:", total_params)  # 54

x_batch = t.randn(8, 3)
print("Output logits shape:", model(x_batch).shape)  # (8, 2)
```

### Example B: Full 5-Step Training Loop on Nonlinear XOR-like Data
```python
import torch as t
import torch.nn as nn
import torch.nn.functional as F

t.manual_seed(0)
X = t.tensor([[0.0, 0.0], [0.0, 1.0], [1.0, 0.0], [1.0, 1.0]])
y = t.tensor([0, 1, 1, 0])  # XOR: impossible for a single linear layer!

class XORNet(nn.Module):
    def __init__(self):
        super().__init__()
        self.fc1 = nn.Linear(2, 8)
        self.fc2 = nn.Linear(8, 2)

    def forward(self, x):
        return self.fc2(F.relu(self.fc1(x)))

model = XORNet()
optimizer = t.optim.Adam(model.parameters(), lr=0.05)
criterion = nn.CrossEntropyLoss()

for epoch in range(150):
    optimizer.zero_grad()
    logits = model(X)
    loss = criterion(logits, y)
    loss.backward()
    optimizer.step()

model.eval()
with t.no_grad():
    preds = model(X).argmax(dim=-1)
print("Final loss:", round(loss.item(), 4))
print("True labels:", y.numpy(), "| Predicted:", preds.numpy())
```

---

## 7. Common Exam Traps & Self-Check Checklist

- **Trap 1 — Missing `optimizer.zero_grad()`:** PyTorch **adds** new gradients onto existing `.grad` buffers. Forgetting `zero_grad()` mixes old and new gradients and ruins optimization.
- **Trap 2 — `nn.Linear(in, out)` weight shape:** `.weight` is `(out, in)`, NOT `(in, out)`.
- **Trap 3 — Putting `F.relu` or `F.softmax` on the output layer:** Never put ReLU on the final regression/logit output (it kills negative predictions!), and never put Softmax before `nn.CrossEntropyLoss()`.
- **Trap 4 — Forgetting `super().__init__()`:** Without it, `model.parameters()` will crash or miss layers.

**Self-Check:**
- [ ] Can I prove why stacking linear layers without activations collapses to a single linear layer?
- [ ] Can I count the exact parameters of any `D_0 -> D_1 -> ... -> D_K` MLP?
- [ ] Can I spot missing `zero_grad()`, wrong `backward()`/`step()` order, or missing `model.eval()`/`torch.no_grad()` in exam code?

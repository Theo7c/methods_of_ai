"""Differential tests: compare pure-NumPy torch shim vs real PyTorch (forward + backward)."""

from __future__ import annotations

import json
import os
import subprocess
import sys
import numpy as np
import pytest

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SHIM_DIR = os.path.join(REPO_ROOT, "study_hub", "py_shims")

REAL_TORCH = pytest.importorskip("torch")


def _run_in_shim(code: str) -> dict:
    """Execute a snippet under the pure-NumPy shim with real torch hidden, returning JSON."""
    wrapper = f"""
import json, sys
import numpy as np
sys.path.insert(0, {SHIM_DIR!r})
import torch
assert not hasattr(torch, "__version__"), "Expected shim torch, got real torch"
{code}
"""
    proc = subprocess.run(
        [sys.executable, "-c", wrapper],
        capture_output=True,
        text=True,
        cwd=REPO_ROOT,
        timeout=30,
    )
    if proc.returncode != 0:
        raise AssertionError(f"Shim subprocess failed:\nSTDOUT:\n{proc.stdout}\nSTDERR:\n{proc.stderr}")
    return json.loads(proc.stdout.strip().splitlines()[-1])


def _assert_close(a, b, tol=1e-4, msg=""):
    a_arr = np.asarray(a, dtype=np.float32)
    b_arr = np.asarray(b, dtype=np.float32)
    assert a_arr.shape == b_arr.shape, f"{msg} shape mismatch: {a_arr.shape} vs {b_arr.shape}"
    np.testing.assert_allclose(a_arr, b_arr, atol=tol, rtol=tol, err_msg=msg)


def test_elementwise_and_reduction_ops():
    t = REAL_TORCH
    x_np = np.array([[-1.5, -0.2, 0.0, 0.7, 2.3], [0.4, -3.1, 1.2, -0.5, 1.8]], dtype=np.float32)
    w_np = np.array([[0.3, -0.4, 0.5, -0.6, 0.7]], dtype=np.float32)

    x = t.tensor(x_np, requires_grad=True)
    w = t.tensor(w_np, requires_grad=True)
    y = ((x * w + 0.5) / 1.3).abs().clamp(-0.5, 1.2)
    loss = y.sum() + y.mean()
    loss.backward()
    real_out = y.detach().numpy().tolist()
    real_gx = x.grad.numpy().tolist()
    real_gw = w.grad.numpy().tolist()

    shim_res = _run_in_shim(f"""
x = torch.tensor({x_np.tolist()!r}, requires_grad=True)
w = torch.tensor({w_np.tolist()!r}, requires_grad=True)
y = torch.clamp(torch.abs((x * w + 0.5) / 1.3), -0.5, 1.2)
loss = y.sum() + y.mean()
loss.backward()
print(json.dumps({{"out": y.detach().numpy().tolist(), "gx": x.grad.numpy().tolist(), "gw": w.grad.numpy().tolist()}}))
""")
    _assert_close(shim_res["out"], real_out, msg="elementwise out")
    _assert_close(shim_res["gx"], real_gx, msg="elementwise gx")
    _assert_close(shim_res["gw"], real_gw, msg="elementwise gw")


def test_sigmoid_extreme_underflow():
    t = REAL_TORCH
    real_val = float(t.log(t.sigmoid(t.tensor(-100.0))).item())
    shim_res = _run_in_shim("""
val = float(torch.log(torch.sigmoid(torch.tensor(-100.0))).item())
print(json.dumps({"is_neginf": bool(np.isneginf(val))}))
""")
    assert np.isneginf(real_val)
    assert shim_res["is_neginf"] is True


def test_softmax_and_log_softmax():
    t = REAL_TORCH
    x_np = np.array([[1.0, 2.0, -0.5, 0.3], [-1.2, 0.0, 3.1, 0.7]], dtype=np.float32)
    w_np = np.array([[0.5, -1.0, 2.0, 0.1], [1.1, 0.2, -0.3, 0.8]], dtype=np.float32)

    # softmax
    x = t.tensor(x_np, requires_grad=True)
    s = t.softmax(x, dim=-1)
    (s * t.tensor(w_np)).sum().backward()
    real_s = s.detach().numpy().tolist()
    real_gs = x.grad.numpy().tolist()

    # log_softmax
    x2 = t.tensor(x_np, requires_grad=True)
    ls = t.log_softmax(x2, dim=-1)
    (ls * t.tensor(w_np)).sum().backward()
    real_ls = ls.detach().numpy().tolist()
    real_gls = x2.grad.numpy().tolist()

    shim_res = _run_in_shim(f"""
x = torch.tensor({x_np.tolist()!r}, requires_grad=True)
w = torch.tensor({w_np.tolist()!r})
s = torch.softmax(x, dim=-1)
(s * w).sum().backward()

x2 = torch.tensor({x_np.tolist()!r}, requires_grad=True)
ls = torch.log_softmax(x2, dim=-1)
(ls * w).sum().backward()
print(json.dumps({{
    "s": s.detach().numpy().tolist(), "gs": x.grad.numpy().tolist(),
    "ls": ls.detach().numpy().tolist(), "gls": x2.grad.numpy().tolist(),
}}))
""")
    _assert_close(shim_res["s"], real_s, msg="softmax out")
    _assert_close(shim_res["gs"], real_gs, msg="softmax grad")
    _assert_close(shim_res["ls"], real_ls, msg="log_softmax out")
    _assert_close(shim_res["gls"], real_gls, msg="log_softmax grad")


def test_getitem_and_masked_fill():
    t = REAL_TORCH
    x_np = np.arange(12, dtype=np.float32).reshape(3, 4) * 0.25 - 1.0
    mask_np = np.array([[True, False, True, False], [False, True, False, False], [True, True, False, False]])

    x = t.tensor(x_np, requires_grad=True)
    m = t.tensor(mask_np)
    a = x[:, 1:3]
    b = x[0, 2]
    c = x.masked_fill(m, -9.0)
    loss = (a * a).sum() + b * 3.0 + (c * 0.5).sum()
    loss.backward()
    real_g = x.grad.numpy().tolist()
    real_c = c.detach().numpy().tolist()

    shim_res = _run_in_shim(f"""
x = torch.tensor({x_np.tolist()!r}, requires_grad=True)
m = torch.tensor({mask_np.tolist()!r})
a = x[:, 1:3]
b = x[0, 2]
c = x.masked_fill(m, -9.0)
loss = (a * a).sum() + b * 3.0 + (c * 0.5).sum()
loss.backward()
print(json.dumps({{"c": c.detach().numpy().tolist(), "g": x.grad.numpy().tolist()}}))
""")
    _assert_close(shim_res["c"], real_c, msg="masked_fill out")
    _assert_close(shim_res["g"], real_g, msg="getitem+masked_fill grad")


def test_cat_and_stack():
    t = REAL_TORCH
    a_np = np.array([[1.0, -2.0], [3.0, 0.5]], dtype=np.float32)
    b_np = np.array([[-0.5, 4.0], [1.5, -1.0]], dtype=np.float32)

    a = t.tensor(a_np, requires_grad=True)
    b = t.tensor(b_np, requires_grad=True)
    c1 = t.cat([a, b], dim=1)
    c2 = t.stack([a, b], dim=0)
    loss = (c1 * 1.5).sum() + (c2 ** 2).sum()
    loss.backward()
    real_ga = a.grad.numpy().tolist()
    real_gb = b.grad.numpy().tolist()

    shim_res = _run_in_shim(f"""
a = torch.tensor({a_np.tolist()!r}, requires_grad=True)
b = torch.tensor({b_np.tolist()!r}, requires_grad=True)
c1 = torch.cat([a, b], dim=1)
c2 = torch.stack([a, b], dim=0)
loss = (c1 * 1.5).sum() + (c2 ** 2).sum()
loss.backward()
print(json.dumps({{"ga": a.grad.numpy().tolist(), "gb": b.grad.numpy().tolist()}}))
""")
    _assert_close(shim_res["ga"], real_ga, msg="cat+stack ga")
    _assert_close(shim_res["gb"], real_gb, msg="cat+stack gb")


def test_bce_with_logits_and_cross_entropy():
    t = REAL_TORCH
    logits_np = np.array([[1.2, -0.4, 0.3], [-1.5, 2.1, 0.0]], dtype=np.float32)
    targets_bce_np = np.array([[1.0, 0.0, 1.0], [0.0, 1.0, 0.0]], dtype=np.float32)
    targets_ce_np = np.array([0, 1], dtype=np.int64)

    x1 = t.tensor(logits_np, requires_grad=True)
    l1 = t.nn.functional.binary_cross_entropy_with_logits(x1, t.tensor(targets_bce_np))
    l1.backward()

    x2 = t.tensor(logits_np, requires_grad=True)
    l2 = t.nn.functional.cross_entropy(x2, t.tensor(targets_ce_np))
    l2.backward()

    shim_res = _run_in_shim(f"""
x1 = torch.tensor({logits_np.tolist()!r}, requires_grad=True)
l1 = torch.nn.functional.binary_cross_entropy_with_logits(x1, torch.tensor({targets_bce_np.tolist()!r}))
l1.backward()

x2 = torch.tensor({logits_np.tolist()!r}, requires_grad=True)
l2 = torch.nn.functional.cross_entropy(x2, torch.tensor({targets_ce_np.tolist()!r}, dtype=torch.long))
l2.backward()
print(json.dumps({{
    "l1": float(l1.item()), "g1": x1.grad.numpy().tolist(),
    "l2": float(l2.item()), "g2": x2.grad.numpy().tolist(),
}}))
""")
    _assert_close(shim_res["l1"], l1.item(), msg="bce loss")
    _assert_close(shim_res["g1"], x1.grad.numpy(), msg="bce grad")
    _assert_close(shim_res["l2"], l2.item(), msg="ce loss")
    _assert_close(shim_res["g2"], x2.grad.numpy(), msg="ce grad")


def test_conv2d_pools_and_batchnorm2d():
    t = REAL_TORCH
    rng = np.random.RandomState(42)
    x_np = rng.randn(2, 3, 6, 6).astype(np.float32)
    conv_w_np = rng.randn(4, 3, 3, 3).astype(np.float32) * 0.2
    conv_b_np = rng.randn(4).astype(np.float32) * 0.1
    bn_w_np = rng.uniform(0.5, 1.5, size=(4,)).astype(np.float32)
    bn_b_np = rng.randn(4).astype(np.float32) * 0.1

    # Real PyTorch
    x = t.tensor(x_np, requires_grad=True)
    conv = t.nn.Conv2d(3, 4, kernel_size=3, stride=1, padding=1)
    bn = t.nn.BatchNorm2d(4)
    mp = t.nn.MaxPool2d(2, stride=2)
    ap = t.nn.AvgPool2d(2, stride=1, padding=0)
    aap = t.nn.AdaptiveAvgPool2d((1, 1))
    with t.no_grad():
        conv.weight.copy_(t.tensor(conv_w_np))
        conv.bias.copy_(t.tensor(conv_b_np))
        bn.weight.copy_(t.tensor(bn_w_np))
        bn.bias.copy_(t.tensor(bn_b_np))

    h = conv(x)
    h = bn(h)
    h = t.relu(h)
    h = mp(h)
    h = ap(h)
    h = aap(h)
    loss = (h ** 2).sum()
    loss.backward()

    real = {
        "loss": float(loss.item()),
        "gx": x.grad.numpy().tolist(),
        "gcw": conv.weight.grad.numpy().tolist(),
        "gcb": conv.bias.grad.numpy().tolist(),
        "gbw": bn.weight.grad.numpy().tolist(),
        "gbb": bn.bias.grad.numpy().tolist(),
        "rm": bn.running_mean.numpy().tolist(),
        "rv": bn.running_var.numpy().tolist(),
    }

    shim = _run_in_shim(f"""
x = torch.tensor({x_np.tolist()!r}, requires_grad=True)
conv = torch.nn.Conv2d(3, 4, kernel_size=3, stride=1, padding=1)
bn = torch.nn.BatchNorm2d(4)
mp = torch.nn.MaxPool2d(2, stride=2)
ap = torch.nn.AvgPool2d(2, stride=1, padding=0)
aap = torch.nn.AdaptiveAvgPool2d((1, 1))
conv.weight.data = torch.tensor({conv_w_np.tolist()!r})
conv.bias.data = torch.tensor({conv_b_np.tolist()!r})
bn.weight.data = torch.tensor({bn_w_np.tolist()!r})
bn.bias.data = torch.tensor({bn_b_np.tolist()!r})

h = conv(x)
h = bn(h)
h = torch.relu(h)
h = mp(h)
h = ap(h)
h = aap(h)
loss = (h ** 2).sum()
loss.backward()
print(json.dumps({{
    "loss": float(loss.item()),
    "gx": x.grad.numpy().tolist(),
    "gcw": conv.weight.grad.numpy().tolist(),
    "gcb": conv.bias.grad.numpy().tolist(),
    "gbw": bn.weight.grad.numpy().tolist(),
    "gbb": bn.bias.grad.numpy().tolist(),
    "rm": bn.running_mean.tolist(),
    "rv": bn.running_var.tolist(),
}}))
""")
    for key in real:
        _assert_close(shim[key], real[key], tol=1e-4, msg=f"cnn pipeline {key}")


def test_no_grad_disables_autograd_in_nn_and_functional():
    res = _run_in_shim("""
x = torch.randn(2, 3, 6, 6, requires_grad=True)
conv = torch.nn.Conv2d(3, 4, 3, padding=1)
bn = torch.nn.BatchNorm2d(4)
lin = torch.nn.Linear(4, 2)
with torch.no_grad():
    h1 = torch.nn.functional.relu(conv(x))
    h2 = torch.nn.functional.softmax(lin(bn(h1).mean(dim=(2, 3))), dim=-1)
    h3 = torch.nn.functional.log_softmax(h2, dim=-1)
    l = torch.nn.functional.binary_cross_entropy_with_logits(h3, torch.ones_like(h3))
# After exiting no_grad, autograd must be re-enabled
assert torch.is_grad_enabled() is True
y = torch.nn.functional.relu(x)
assert y.requires_grad is True
print(json.dumps({
    "h1_rg": h1.requires_grad,
    "h2_rg": h2.requires_grad,
    "h3_rg": h3.requires_grad,
    "l_rg": l.requires_grad,
}))
""")
    assert res == {"h1_rg": False, "h2_rg": False, "h3_rg": False, "l_rg": False}


def test_tiny_cnn_training_decreases_loss():
    res = _run_in_shim("""
torch.manual_seed(0)
x = torch.randn(8, 1, 6, 6)
y = torch.tensor([0, 1, 0, 1, 0, 1, 0, 1], dtype=torch.long)

model = torch.nn.Sequential(
    torch.nn.Conv2d(1, 4, kernel_size=3, padding=1),
    torch.nn.BatchNorm2d(4),
    torch.nn.ReLU(),
    torch.nn.MaxPool2d(2),
    torch.nn.Flatten(),
    torch.nn.Linear(4 * 3 * 3, 2),
)
opt = torch.optim.Adam(model.parameters(), lr=0.05)
criterion = torch.nn.CrossEntropyLoss()

losses = []
for _ in range(15):
    opt.zero_grad()
    out = model(x)
    loss = criterion(out, y)
    loss.backward()
    opt.step()
    losses.append(float(loss.item()))

print(json.dumps({
    "first": losses[0],
    "last": losses[-1],
    "conv_grad_not_none": model._modules["0"].weight.grad is not None,
}))
""")
    assert res["conv_grad_not_none"] is True
    assert res["last"] < res["first"] * 0.5, f"Loss did not decrease enough: {res}"

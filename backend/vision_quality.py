"""Classical computer-vision quality inspection + defective-batch forecasting (A5).

HONEST-DATA CONVENTION:
- OpenCV/PyTorch are NOT dependencies of this repo, so the CV path uses Pillow
  only: grayscale gradient (Sobel-style) maps, texture-variance anomaly,
  color-histogram deviation vs a per-sector reference, and scratch/dent proxy
  metrics. method "classical_cv_heuristic", evidence_status
  "image_statistics_only". It does NOT claim a trained vision model.
- The batch forecast fits exponential smoothing over seeded baseline defect
  rates plus persisted inspections (vision_inspections table, image statistics
  only, never raw images or PII).

No em dash or en dash is used in this file.
"""

from __future__ import annotations

import io
import math
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from backend.bn_strings import BN

try:
    from PIL import Image
except ImportError:  # pragma: no cover
    Image = None

# Per-sector reference color histograms (4x4x4 RGB bins, normalized), seeded
# reference values labelled as such.
def _reference_histogram(sector: str) -> List[float]:
    import hashlib
    h = hashlib.sha256(f"ref_hist_{sector}".encode()).digest()
    bins = [b + 8 for b in h[:64]]
    total = sum(bins)
    return [b / total for b in bins]

# Seeded baseline weekly defect-rate (%) series per sector (modelled).
def _seeded_defect_series(sector: str) -> List[float]:
    import hashlib
    h = hashlib.sha256(f"defect_series_{sector}".encode()).digest()
    base = 1.2 + (h[0] % 40) / 10.0  # 1.2 .. 5.2
    series = []
    for i in range(24):
        wave = math.sin(i / 3.0 + h[1]) * 0.4
        series.append(round(max(0.2, base + wave + (h[(i % 32)] % 7) / 10.0), 2))
    return series


def _histogram(img, bins: int = 4) -> List[float]:
    small = img.convert("RGB").resize((64, 64))
    hist = [0] * (bins ** 3)
    for r, g, b in small.getdata():
        idx = (r * bins // 256) * bins * bins + (g * bins // 256) * bins + (b * bins // 256)
        hist[idx] += 1
    total = sum(hist) or 1
    return [h / total for h in hist]


def analyze_image_cv(image_bytes: bytes, sector: str) -> Dict[str, Any]:
    """Classical CV heuristics on one image. Returns defect probability + stats."""
    if Image is None:
        raise RuntimeError("Pillow is required for CV inspection")
    with Image.open(io.BytesIO(image_bytes)) as img:
        img.load()
        rgb = img.convert("RGB")
        rgb.thumbnail((256, 256))
        gray = rgb.convert("L")
        w, h = gray.size
        px = list(gray.getdata())
        # Sobel-style gradient magnitude
        grads = []
        for y in range(1, h - 1):
            row = y * w
            for x in range(1, w - 1):
                gx = (-px[row - w + x - 1] + px[row - w + x + 1]
                      - 2 * px[row + x - 1] + 2 * px[row + x + 1]
                      - px[row + w + x - 1] + px[row + w + x + 1])
                gy = (-px[row - w + x - 1] - 2 * px[row - w + x] - px[row - w + x + 1]
                      + px[row + w + x - 1] + 2 * px[row + w + x] + px[row + w + x + 1])
                grads.append(math.hypot(gx, gy))
        grads.sort()
        n = len(grads)
        mean_grad = sum(grads) / n
        p90_grad = grads[int(n * 0.9)]
        p99_grad = grads[int(n * 0.99)] if n > 100 else grads[-1]
        edge_anomaly = p99_grad / (mean_grad + 1e-6)  # high tail ratio = scratch/dent proxy
        # local texture variance (8x8 blocks)
        block = 8
        variances = []
        for by in range(0, h - block, block):
            for bx in range(0, w - block, block):
                vals = [px[(by + dy) * w + bx + dx] for dy in range(block) for dx in range(block)]
                m = sum(vals) / len(vals)
                variances.append(sum((v - m) ** 2 for v in vals) / len(vals))
        variances.sort()
        texture_anomaly = variances[int(len(variances) * 0.95)] / (sum(variances) / len(variances) + 1e-6)
        # color histogram deviation vs sector reference
        hist = _histogram(rgb)
        ref = _reference_histogram(sector)
        hist_dev = sum(abs(a - b) for a, b in zip(hist, ref)) / 2.0
        # brightness uniformity
        mean_b = sum(px) / n
        std_b = math.sqrt(sum((v - mean_b) ** 2 for v in px) / n)

    # weighted logistic heuristic (fixed documented weights, not a trained model)
    z = (
        2.2 * min(3.0, edge_anomaly) / 3.0
        + 1.6 * min(3.0, texture_anomaly) / 3.0
        + 1.8 * min(1.0, hist_dev)
        + 0.4 * (std_b / 64.0)
        - 2.6
    )
    defect_probability = 1.0 / (1.0 + math.exp(-z))
    confidence = min(0.95, 0.5 + (w * h) / (256 * 256) * 0.45)
    return {
        "method": "classical_cv_heuristic",
        "evidence_status": "image_statistics_only",
        "resolution": f"{w}x{h}",
        "mean_gradient": round(mean_grad, 2),
        "p99_gradient": round(p99_grad, 2),
        "edge_anomaly_ratio": round(edge_anomaly, 3),
        "texture_anomaly_ratio": round(texture_anomaly, 3),
        "color_histogram_deviation": round(hist_dev, 4),
        "brightness_std": round(std_b, 2),
        "defect_probability": round(defect_probability, 4),
        "confidence": round(confidence, 3),
        "note_en": "Heuristic image statistics only. Not a trained CV model and not a quality certification.",
        "note_bn": BN["image_statistics_only_bn"],
    }


def _holt_linear(series: List[float], alpha: float = 0.4, beta: float = 0.15) -> tuple:
    """Holt's linear trend: returns (level, trend, residual_std)."""
    if len(series) < 3:
        return _exp_smoothing(series, alpha) + (0.0,)
    level = series[0]
    trend = series[1] - series[0]
    resid = []
    for v in series[2:]:
        pred = level + trend
        resid.append(v - pred)
        new_level = alpha * v + (1 - alpha) * (level + trend)
        trend = beta * (new_level - level) + (1 - beta) * trend
        level = new_level
    std = math.sqrt(sum(r * r for r in resid) / max(1, len(resid))) if resid else 0.5
    return level, trend, std


def _backtest_mape(series: List[float], alpha: float = 0.4) -> float:
    """One-step-ahead MAPE of exponential smoothing on the series."""
    if len(series) < 4:
        return 0.0
    level = series[0]
    errs = []
    for v in series[1:]:
        errs.append(abs(v - level) / max(1e-6, abs(v)))
        level = alpha * v + (1 - alpha) * level
    return round(sum(errs) / len(errs) * 100.0, 2)


def _exp_smoothing(series: List[float], alpha: float = 0.4) -> tuple:
    if not series:
        return 0.0, 0.0
    level = series[0]
    for v in series[1:]:
        level = alpha * v + (1 - alpha) * level
    # residual std for the confidence interval
    resid = []
    l = series[0]
    for v in series[1:]:
        resid.append(v - l)
        l = alpha * v + (1 - alpha) * l
    std = math.sqrt(sum(r * r for r in resid) / max(1, len(resid))) if resid else 0.5
    return level, std


def defect_forecast(sector: str, product_name: str = "", batch_size_units: int = 5000,
                    inspections: Optional[List[float]] = None) -> Dict[str, Any]:
    """Forecast defective units for the next batch.

    Series = seeded baseline (modelled) + persisted inspection defect
    probabilities (percent). Exponential smoothing + normal CI.
    """
    series = _seeded_defect_series(sector)
    if inspections:
        series = series + inspections
    level, trend, std = _holt_linear(series)
    rate_pct = max(0.1, level + trend)  # one-step-ahead Holt forecast
    mape = _backtest_mape(series)
    lower_pct = max(0.0, rate_pct - 1.96 * std)
    upper_pct = rate_pct + 1.96 * std
    predicted_units = rate_pct / 100.0 * batch_size_units
    return {
        "sector": sector,
        "product_name": product_name,
        "batch_size_units": batch_size_units,
        "method": "holt_linear_trend_over_seeded_baseline_plus_persisted_inspections",
        "backtest_mape_pct": mape,
        "trend_pct_per_step": round(trend, 4),
        "evidence_status": "modelled_not_live",
        "data_points": len(series),
        "forecast_defect_rate_pct": round(rate_pct, 3),
        "confidence_interval_pct": {"lower": round(lower_pct, 3), "upper": round(upper_pct, 3)},
        "predicted_defective_units": round(predicted_units, 1),
        "predicted_defective_units_range": [round(lower_pct / 100.0 * batch_size_units, 1), round(upper_pct / 100.0 * batch_size_units, 1)],
        "history_series_pct": [round(v, 3) for v in series[-24:]],
        "predicted_defective_units_bn": BN["predicted_defective_units_bn"],
        "confidence_interval_bn": BN["confidence_interval_bn"],
        "note_en": "Defect-rate history is seeded (modelled) plus image-statistics inspections; not a lab measurement.",
        "note_bn": BN["modelled_not_live_bn"],
        "summary_en": f"Forecast defect rate {rate_pct:.2f}% for next batch of {batch_size_units} -> about {predicted_units:.0f} defective units.",
        "summary_bn": BN["defect_summary_bn"],
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
    }


def inspections_for_sector(sector: str, limit: int = 200) -> List[float]:
    """Persisted inspection defect probabilities (percent) for a sector."""
    from backend.database import SessionLocal
    from backend.models import VisionInspection
    with SessionLocal() as db:
        rows = (db.query(VisionInspection)
                .filter(VisionInspection.sector == sector, VisionInspection.defect_probability.isnot(None))
                .order_by(VisionInspection.created_at.desc())
                .limit(limit)
                .all())
        return [r.defect_probability * 100.0 for r in rows]


def record_inspection(sector: str, product_name: str, batch_size_units: int,
                      cv_result: Dict[str, Any]) -> None:
    """Persist image statistics only. Never raw images or PII."""
    from backend.database import SessionLocal
    from backend.models import VisionInspection
    with SessionLocal() as db:
        row = VisionInspection(
            sector=sector,
            product_name=product_name[:300],
            batch_size_units=batch_size_units,
            defect_probability=cv_result.get("defect_probability"),
            confidence=cv_result.get("confidence"),
            method="classical_cv_heuristic",
            evidence_status="image_statistics_only",
            metrics_json={
                "resolution": cv_result.get("resolution"),
                "edge_anomaly_ratio": cv_result.get("edge_anomaly_ratio"),
                "texture_anomaly_ratio": cv_result.get("texture_anomaly_ratio"),
                "color_histogram_deviation": cv_result.get("color_histogram_deviation"),
                "brightness_std": cv_result.get("brightness_std"),
            },
        )
        db.add(row)
        db.commit()

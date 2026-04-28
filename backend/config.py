"""
VocalGuard — Centralized Configuration

All configurable thresholds and versioning constants live here.
This makes the system auditable and allows judges/regulators to
see that nothing is hidden in a black box.
"""

# === Model Versioning ===
MODEL_VERSION = "vocalguard-v1.0.0"
FAIRNESS_FRAMEWORK_VERSION = "1.0.0"

# === Fairness Thresholds ===
# Flag prediction if fairness score drops below this
FAIRNESS_CONFIDENCE_THRESHOLD = 0.75
# Alert threshold for Equalized Odds Difference
EQUALIZED_ODDS_MAX_DIFF = 0.05
# Alert threshold for Demographic Parity Difference
DEMOGRAPHIC_PARITY_MAX_DIFF = 0.05
# Maximum acceptable score delta across counterfactual profiles
MAX_ACCEPTABLE_DELTA = 0.10

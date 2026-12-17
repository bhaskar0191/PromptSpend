from decimal import Decimal, ROUND_HALF_UP
from typing import Iterable, Tuple

from app.schemas.workload import WorkloadCostInput
from app.services.recommendation_engine import get_optimized_model


_TOKENS_PER_MILLION = Decimal("1000000")
_CENT = Decimal("0.01")

# Standard USD prices per million tokens from OpenAI's pricing page.
MODEL_RATES = {
    "gpt-4o": (Decimal("2.50"), Decimal("10.00")),
    "gpt-4o-mini": (Decimal("0.15"), Decimal("0.60")),
    "gpt-4.1": (Decimal("2.00"), Decimal("8.00")),
    "gpt-4.1-mini": (Decimal("0.40"), Decimal("1.60")),
    "claude-3-5-sonnet": (Decimal("3.00"), Decimal("15.00")),
}
_DEFAULT_MODEL_RATES = (Decimal("3.00"), Decimal("15.00"))


def _monthly_cost(workload: WorkloadCostInput, model: str) -> Decimal:
    normalized_model = model.strip().casefold()
    input_rate, output_rate = MODEL_RATES.get(normalized_model, _DEFAULT_MODEL_RATES)
    monthly_input_tokens = workload.requests_month * workload.input_tokens
    monthly_output_tokens = workload.requests_month * workload.output_tokens
    return (
        Decimal(monthly_input_tokens) * input_rate
        + Decimal(monthly_output_tokens) * output_rate
    ) / _TOKENS_PER_MILLION


def calculate_costs(
    workloads: Iterable[WorkloadCostInput],
) -> Tuple[Decimal, Decimal, Decimal]:
    current_monthly_cost = Decimal("0")
    optimized_monthly_cost = Decimal("0")

    for workload in workloads:
        current_model = workload.model.strip().casefold()
        optimized_model = get_optimized_model(workload.provider, workload.model)
        current_monthly_cost += _monthly_cost(workload, current_model)
        optimized_monthly_cost += _monthly_cost(workload, optimized_model)

    current_monthly_cost = current_monthly_cost.quantize(
        _CENT, rounding=ROUND_HALF_UP
    )
    optimized_monthly_cost = optimized_monthly_cost.quantize(
        _CENT, rounding=ROUND_HALF_UP
    )
    annual_savings = (
        (current_monthly_cost - optimized_monthly_cost) * Decimal("12")
    ).quantize(_CENT, rounding=ROUND_HALF_UP)
    return current_monthly_cost, optimized_monthly_cost, annual_savings
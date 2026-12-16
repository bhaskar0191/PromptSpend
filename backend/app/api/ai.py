from fastapi import APIRouter, HTTPException
from openai import OpenAIError

from app.schemas.workload import (
    CalculateRequest,
    CalculateResponse,
    ModelRecommendation,
    RecommendationResponse,
    WorkloadParseRequest,
    WorkloadParseResponse,
)
from app.services.llm_parser import parse_workload_description
from app.services.pricing_engine import calculate_costs
from app.services.recommendation_engine import get_optimized_model


router = APIRouter(tags=["ai"])


@router.post("/api/parse-workload", response_model=WorkloadParseResponse)
def parse_workload(
    payload: WorkloadParseRequest,
) -> WorkloadParseResponse:
    try:
        return parse_workload_description(payload.description)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except OpenAIError as exc:
        raise HTTPException(
            status_code=502, detail="Workload parsing provider request failed"
        ) from exc
    except ValueError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@router.post("/api/calculate", response_model=CalculateResponse)
def calculate(payload: CalculateRequest) -> CalculateResponse:
    try:
        current_monthly_cost, optimized_cost, annual_savings = calculate_costs(
            payload.workloads
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    return CalculateResponse(
        current_monthly_cost=float(current_monthly_cost),
        optimized_cost=float(optimized_cost),
        annual_savings=float(annual_savings),
    )


@router.post("/api/recommendations", response_model=RecommendationResponse)
def recommend(payload: CalculateRequest) -> RecommendationResponse:
    try:
        recommendations = [
            ModelRecommendation(
                provider=workload.provider,
                current_model=workload.model,
                recommended_model=get_optimized_model(
                    workload.provider, workload.model
                ),
            )
            for workload in payload.workloads
        ]
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    return RecommendationResponse(recommendations=recommendations)
from typing import Optional

from pydantic import BaseModel, Field


class WorkloadCreate(BaseModel):
    report_id: Optional[str] = Field(default=None, max_length=36)
    provider: Optional[str] = None
    model: Optional[str] = None
    requests_month: Optional[int] = None
    input_tokens: Optional[int] = None
    output_tokens: Optional[int] = None
    task_type: Optional[str] = None


class WorkloadResponse(WorkloadCreate):
    id: str = Field(max_length=36)

    class Config:
        orm_mode = True
        from_attributes = True


class WorkloadParseRequest(BaseModel):
    description: str = Field(min_length=1)


class ParsedWorkload(BaseModel):
    provider: str
    model: str
    requests_month: Optional[int] = None
    input_tokens: Optional[int] = None
    output_tokens: Optional[int] = None
    task_type: Optional[str] = None
    inferred: bool


class WorkloadParseResponse(BaseModel):
    workloads: list[ParsedWorkload]


class WorkloadCostInput(BaseModel):
    provider: str
    model: str
    requests_month: int = Field(ge=0)
    input_tokens: int = Field(ge=0, description="Average input tokens per request")
    output_tokens: int = Field(ge=0, description="Average output tokens per request")


class CalculateRequest(BaseModel):
    workloads: list[WorkloadCostInput]


class CalculateResponse(BaseModel):
    current_monthly_cost: float
    optimized_cost: float
    annual_savings: float


class ModelRecommendation(BaseModel):
    provider: str
    current_model: str
    recommended_model: str


class RecommendationResponse(BaseModel):
    recommendations: list[ModelRecommendation]
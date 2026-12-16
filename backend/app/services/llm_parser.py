import json
import os
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI, OpenAIError
from pydantic import ValidationError

from app.schemas.workload import WorkloadParseResponse


load_dotenv(Path(__file__).resolve().parents[2] / ".env")


def parse_workload_description(description: str) -> WorkloadParseResponse:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("OPENAI_API_KEY must be configured")

    client = OpenAI(api_key=api_key)
    response = client.chat.completions.create(
        model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
        response_format={"type": "json_object"},
        messages=[
            {
                "role": "system",
                "content": (
                    "Extract workloads from the description and return a JSON "
                    'object shaped as {"workloads":[...]}. Each workload must '
                    "include provider, model, and inferred. Include "
                    "requests_month, input_tokens, output_tokens, and task_type "
                    "when available; otherwise use null. Set inferred=true if "
                    "any returned value is estimated. For a generic GPT-4o "
                    "support bot with no stated volume, infer 40000 monthly "
                    "requests, provider OpenAI, model GPT-4o, and task_type "
                    "chat. Do not treat inferred values as user-provided facts."
                ),
            },
            {"role": "user", "content": description},
        ],
    )

    if not response.choices or not response.choices[0].message.content:
        raise ValueError("OpenAI returned an empty workload result")

    try:
        result = json.loads(response.choices[0].message.content)
        return WorkloadParseResponse.parse_obj(result)
    except (json.JSONDecodeError, ValidationError) as exc:
        raise ValueError("OpenAI returned invalid workload JSON") from exc
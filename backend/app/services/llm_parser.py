import json
import os
import re
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI, OpenAIError
from pydantic import ValidationError

from app.schemas.workload import WorkloadParseResponse


load_dotenv(Path(__file__).resolve().parents[2] / ".env")


def _fallback_workload(description: str) -> WorkloadParseResponse:
    lowered = description.casefold()

    if "claude" in lowered:
        provider = "Anthropic"
        model = "claude-3-5-sonnet"
    elif "gpt-4.1-mini" in lowered:
        provider = "OpenAI"
        model = "gpt-4.1-mini"
    elif "gpt-4.1" in lowered:
        provider = "OpenAI"
        model = "gpt-4.1"
    elif "gpt-4o-mini" in lowered:
        provider = "OpenAI"
        model = "gpt-4o-mini"
    else:
        provider = "OpenAI"
        model = "gpt-4o"

    def find_number(pattern: str) -> int | None:
        match = re.search(pattern, lowered)
        if not match:
            return None
        return int(match.group(1).replace(",", "").replace("_", "").replace(" ", ""))

    requests_month = find_number(
        r"(\d[\d,_ ]*)\s*(?:requests?|calls?)\s*(?:per|a|/)\s*month"
    )
    input_tokens = find_number(
        r"(\d[\d,_ ]*)\s*(?:input\s+)?tokens?\s*(?:per|/)\s*(?:request|call)"
    )
    output_tokens = find_number(
        r"(\d[\d,_ ]*)\s*(?:output\s+)?tokens?\s*(?:per|/)\s*(?:request|call)"
    )

    if requests_month is None:
        requests_month = 40000
    if input_tokens is None:
        input_tokens = 1000
    if output_tokens is None:
        output_tokens = 300

    was_inferred = (
        requests_month == 40000
        or input_tokens == 1000
        or output_tokens == 300
    )

    return WorkloadParseResponse(
        workloads=[
            {
                "provider": provider,
                "model": model,
                "requests_month": requests_month,
                "input_tokens": input_tokens,
                "output_tokens": output_tokens,
                "task_type": "chat",
                "inferred": was_inferred,
            }
        ]
    )


def parse_workload_description(description: str) -> WorkloadParseResponse:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        return _fallback_workload(description)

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
        return WorkloadParseResponse.model_validate(result)
    except (json.JSONDecodeError, ValidationError) as exc:
        raise ValueError("OpenAI returned invalid workload JSON") from exc
OPTIMIZED_MODELS = {
    "gpt-4o": "gpt-4o-mini",
    "gpt-4o-mini": "gpt-4o-mini",
    "gpt-4.1": "gpt-4.1-mini",
    "gpt-4.1-mini": "gpt-4.1-mini",
}


def get_optimized_model(provider: str, model: str) -> str:
    if provider.strip().casefold() != "openai":
        raise ValueError(f"Pricing recommendations are not available for {provider}")

    normalized_model = model.strip().casefold()
    optimized_model = OPTIMIZED_MODELS.get(normalized_model)
    if optimized_model is None:
        raise ValueError(f"No optimization recommendation for model {model}")

    return optimized_model
OPTIMIZED_MODELS = {
    "gpt-4o": "gpt-4o-mini",
    "gpt-4o-mini": "gpt-4o-mini",
    "gpt-4.1": "gpt-4.1-mini",
    "gpt-4.1-mini": "gpt-4.1-mini",
}


def get_optimized_model(provider: str, model: str) -> str:
    normalized_model = model.strip().casefold()
    provider_name = provider.strip().casefold()

    if provider_name == "openai":
        aliases = {
            "openai/gpt-4o": "gpt-4o",
            "openai/gpt-4o-mini": "gpt-4o-mini",
            "openai/gpt-4.1": "gpt-4.1",
            "openai/gpt-4.1-mini": "gpt-4.1-mini",
        }
        normalized_model = aliases.get(f"{provider_name}/{normalized_model}", normalized_model)
        return OPTIMIZED_MODELS.get(normalized_model, normalized_model)

    if provider_name == "anthropic":
        aliases = {
            "claude-3-5-sonnet": "claude-3-5-sonnet",
            "claude-3.5-sonnet": "claude-3-5-sonnet",
        }
        return aliases.get(normalized_model, normalized_model)

    return normalized_model
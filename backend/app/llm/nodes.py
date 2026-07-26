import json
import logging
from typing import Any

logger = logging.getLogger(__name__)


def router_node(state: dict) -> dict:
    """Decides which model to call based on task_type."""
    task_type = state.get("task_type", "conversational")
    structured = task_type in ("structured", "quiz", "roadmap")

    state["_model_type"] = "mistral" if structured else "grok"
    state["_structured"] = structured
    return state


def retrieve_node(state: dict) -> dict:
    """Calls retrievers to get context, adds to state['context']."""
    query = state.get("query", "")
    # Guard: context must always be a dict (sometimes passed as "" from orchestrator)
    raw_context = state.get("context", {})
    context: dict = raw_context if isinstance(raw_context, dict) else {}

    try:
        from app.llm.retrievers import PineconeRetriever, HelixDBRetriever

        if query:
            pinecone = PineconeRetriever()
            search_results = pinecone.search(query, top_k=3)
            if search_results:
                context["semantic_search"] = search_results
                context["semantic_context"] = "\n".join(
                    r["text"] for r in search_results if r.get("text")
                )

        student_id = state.get("student_id")
        if student_id:
            helix = HelixDBRetriever()
            mastery_graph = helix.get_student_mastery_graph(student_id)
            if mastery_graph.get("nodes"):
                context["mastery_graph"] = mastery_graph

            weak_path = helix.find_weak_path(
                student_id, state.get("query", "")
            )
            if weak_path:
                context["weak_path"] = weak_path
    except Exception as e:
        logger.error(f"Retrieval failed: {e}")

    state["context"] = context
    return state


def inject_ml_context_node(state: dict) -> dict:
    """Takes state['ml_data'] and adds it as prompt context."""
    ml_data = state.get("ml_data") or {}
    context = state.get("context", {})

    mastery_scores = ml_data.get("mastery_scores", {})
    weak_topics = ml_data.get("weak_topics", [])
    predictions = ml_data.get("predictions", {})

    ml_context_parts = []

    if mastery_scores:
        scores_summary = {
            topic: f"{score:.0%}" for topic, score in mastery_scores.items()
        }
        ml_context_parts.append(
            f"Student Mastery Scores: {json.dumps(scores_summary)}"
        )

    if weak_topics:
        ml_context_parts.append(f"Weak Topics: {', '.join(weak_topics)}")

    if predictions:
        ml_context_parts.append(
            f"Performance Predictions: {json.dumps(predictions)}"
        )

    context["ml_prompt_context"] = "\n".join(ml_context_parts)
    context["weak_topics"] = weak_topics
    context["mastery_scores"] = mastery_scores

    state["context"] = context
    return state


def generate_node(state: dict) -> dict:
    """Calls the model router to generate a response."""
    task_type = state.get("task_type", "conversational")
    query = state.get("query", "")
    context = state.get("context", {})
    ml_data = state.get("ml_data") or {}

    prompt = _build_prompt(task_type, query, context, ml_data)

    try:
        from app.llm.router import ModelRouter

        router = ModelRouter()
        structured = task_type in ("structured", "quiz", "roadmap")

        if structured:
            result = router.generate_structured(
                prompt=prompt,
                output_schema={"type": "object"},
            )
            state["output"] = json.dumps(result) if isinstance(result, dict) else result
        else:
            messages = _build_conversation_messages(query, context, ml_data)
            result = router.generate_chat(messages)
            state["output"] = result

        state["_prompt"] = prompt
    except Exception as e:
        logger.error(f"Generation failed: {e}")
        state["output"] = "I encountered an error while generating a response. Please try again."
        state["_error"] = str(e)

    return state


def validate_node(state: dict) -> dict:
    """Validates output (JSON parse check), sets state['valid']. """
    output = state.get("output", "")
    task_type = state.get("task_type", "conversational")
    structured = task_type in ("structured", "quiz", "roadmap")

    if not output:
        state["valid"] = False
        return state

    if structured:
        try:
            if isinstance(output, str):
                json.loads(output)
            elif isinstance(output, dict):
                pass
            state["valid"] = True
        except (json.JSONDecodeError, TypeError):
            state["valid"] = False
            logger.warning(f"Structured output validation failed for task: {task_type}")
    else:
        state["valid"] = bool(output.strip()) and len(output.strip()) > 10

    return state


def fallback_route(state: dict) -> str:
    """Conditional edge: returns 'generate' if not valid, 'end' if valid."""
    return "generate" if not state.get("valid", False) else "end"


def _build_prompt(task_type: str, query: str, context: dict, ml_data: dict) -> str:
    ml_context = context.get("ml_prompt_context", "")
    semantic_context = context.get("semantic_context", "")

    prompt_parts = []

    if ml_context:
        prompt_parts.append(f"[LEARNING CONTEXT]\n{ml_context}\n")

    if semantic_context:
        prompt_parts.append(f"[REFERENCE MATERIAL]\n{semantic_context}\n")

    prompt_parts.append(f"[TASK]\n{query}")

    if task_type == "quiz":
        prompt_parts.append(
            "\n\n[FORMAT]\nRespond with valid JSON only."
        )
    elif task_type == "roadmap":
        prompt_parts.append(
            "\n\n[FORMAT]\nProvide a structured markdown roadmap with clear sections."
        )

    return "\n".join(prompt_parts)


def _build_conversation_messages(query: str, context: dict, ml_data: dict) -> list:
    messages = []

    system_parts = [
        "You are an AI study mentor helping a student with their learning journey."
    ]

    ml_context = context.get("ml_prompt_context", "")
    if ml_context:
        system_parts.append(f"\nStudent learning data:\n{ml_context}")

    semantic_context = context.get("semantic_context", "")
    if semantic_context:
        system_parts.append(f"\nReference material:\n{semantic_context}")

    messages.append({"role": "system", "content": "\n".join(system_parts)})

    chat_history = context.get("chat_history", [])
    for msg in chat_history[-6:]:
        role = msg.get("role", "user")
        content = msg.get("content", "")
        messages.append({"role": role, "content": content})

    messages.append({"role": "user", "content": query})

    return messages

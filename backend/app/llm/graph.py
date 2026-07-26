import logging
from typing import Any, TypedDict

logger = logging.getLogger(__name__)


class LLMState(TypedDict):
    task_type: str
    ml_data: dict
    query: str
    context: dict
    output: str
    valid: bool
    student_id: str
    conversation_id: str


def build_llm_graph():
    """Build the LLM orchestrator state graph.

    Uses LangGraph if available, otherwise provides a simple sequential fallback.
    """
    try:
        return _build_langgraph()
    except ImportError:
        logger.warning(
            "langgraph not available, using sequential fallback executor"
        )
        return SequentialGraphExecutor()
    except Exception as e:
        logger.error(f"Failed to build LangGraph: {e}, using fallback executor")
        return SequentialGraphExecutor()


def _build_langgraph():
    from langgraph.graph import StateGraph, END
    from app.llm.nodes import (
        router_node,
        retrieve_node,
        inject_ml_context_node,
        generate_node,
        validate_node,
        fallback_route,
    )

    workflow = StateGraph(LLMState)

    workflow.add_node("router", router_node)
    workflow.add_node("retrieve", retrieve_node)
    workflow.add_node("inject_ml_context", inject_ml_context_node)
    workflow.add_node("generate", generate_node)
    workflow.add_node("validate", validate_node)

    workflow.set_entry_point("router")

    workflow.add_edge("router", "retrieve")
    workflow.add_edge("retrieve", "inject_ml_context")
    workflow.add_edge("inject_ml_context", "generate")
    workflow.add_edge("generate", "validate")

    workflow.add_conditional_edges(
        "validate",
        fallback_route,
        {
            "generate": "generate",
            "end": END,
        },
    )

    return workflow.compile()


class SequentialGraphExecutor:
    """Fallback executor that runs nodes sequentially when LangGraph is unavailable."""

    NODE_ORDER = [
        "router",
        "retrieve",
        "inject_ml_context",
        "generate",
        "validate",
    ]

    def invoke(self, input_data: dict, config=None) -> dict:
        from app.llm.nodes import (
            router_node,
            retrieve_node,
            inject_ml_context_node,
            generate_node,
            validate_node,
        )

        NODES = {
            "router": router_node,
            "retrieve": retrieve_node,
            "inject_ml_context": inject_ml_context_node,
            "generate": generate_node,
            "validate": validate_node,
        }

        state: dict = dict(input_data)
        state.setdefault("task_type", "conversational")
        state.setdefault("ml_data", {})
        state.setdefault("query", "")
        state.setdefault("context", {})
        state.setdefault("output", "")
        state.setdefault("valid", False)
        state.setdefault("student_id", "")
        state.setdefault("conversation_id", "")

        max_retries = 3

        for node_name in self.NODE_ORDER:
            node_fn = NODES[node_name]
            state = node_fn(state)

        retries = 0
        while not state.get("valid", False) and retries < max_retries:
            if "generate" not in self.NODE_ORDER:
                break
            # Re-run generate and validate if validation failed
            state = generate_node(state)
            state = validate_node(state)
            retries += 1

        return state

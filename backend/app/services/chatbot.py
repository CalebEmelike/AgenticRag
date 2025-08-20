from typing import Annotated
from typing_extensions import TypedDict

from langchain.chat_models import init_chat_model
from langchain_tavily import TavilySearch

from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode, tools_condition

from dotenv import load_dotenv
import os

load_dotenv()


class State(TypedDict):
    messages: Annotated[list, add_messages]


def create_chatbot_graph():
    """Create and return a chatbot graph instance."""
    graph_builder = StateGraph(State)

    tool = TavilySearch(max_results=2, api_key=os.getenv("TAVILY_API_KEY"))
    tools = [tool]
    
    # Use the corrected model configuration
    llm_with_fallbacks = init_chat_model(
        "openai/gpt-oss-20b",
        model_provider="groq",
        api_key=os.getenv("GROQ_API_KEY")
    ).with_fallbacks([
        init_chat_model(
            "openai/gpt-oss-20b",
            model_provider="groq",
            api_key=os.getenv("GROQ_API_KEY")
        )
    ])
    
    llm_with_tools = llm_with_fallbacks.bind_tools(tools)

    def chatbot(state: State):
        return {"messages": [llm_with_tools.invoke(state["messages"])]}

    graph_builder.add_node("chatbot", chatbot)

    tool_node = ToolNode(tools=[tool])
    graph_builder.add_node("tools", tool_node)

    graph_builder.add_conditional_edges(
        "chatbot",
        tools_condition,
    )
    # Any time a tool is called, we return to the chatbot to decide the next step
    graph_builder.add_edge("tools", "chatbot")
    graph_builder.add_edge(START, "chatbot")

    return graph_builder.compile()


def get_chatbot_response(messages: list):
    """Get response from the basic chatbot."""
    print(f"Input messages to graph: {messages}")
    
    # Create a new graph instance for each request to avoid state persistence
    graph = create_chatbot_graph()
    
    result = graph.invoke({"messages": messages})
    print(f"Graph result: {result}")
    return result
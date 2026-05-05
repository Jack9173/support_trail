import os
import json
import requests
from langchain_huggingface import HuggingFaceEndpoint, HuggingFaceEndpointEmbeddings
from langchain_chroma import Chroma
from langchain_core.prompts import PromptTemplate
from langchain_community.utilities import SQLDatabase
from langchain_community.agent_toolkits import create_sql_agent

# --- 1. Ticket Auto-Classification (Triage Agent) ---
def classify_ticket_with_llm(description):
    api_key = os.environ.get('LLM_API_KEY')
    url = "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2"
    headers = {"Authorization": f"Bearer {api_key}"}
    
    prompt = f"""[INST] You are a highly accurate support ticket classification system.
    Analyze the following support ticket description and suggest a category and priority.
    Allowed categories: billing, technical, account, general
    Allowed priorities: low, medium, high, critical
    Description: "{description}"
    You must respond ONLY with a valid JSON object. Do not include markdown formatting. [/INST]"""
    
    try:
        response = requests.post(url, headers=headers, json={"inputs": prompt, "parameters": {"temperature": 0.1}})
        if response.status_code == 200:
            generated_text = response.json()[0]['generated_text'].replace(prompt, '').strip()
            return json.loads(generated_text)
    except Exception:
        pass
    
    # Graceful Fallback if the free Hugging Face API is overloaded
    return {"category": "general", "priority": "low"}

# --- 2. RAG Resolution Agent ---
def generate_rag_resolution(ticket_description):
    embeddings = HuggingFaceEndpointEmbeddings(
        model="sentence-transformers/all-MiniLM-L6-v2",
        task="feature-extraction",
        huggingfacehub_api_token=os.environ.get("LLM_API_KEY"),
    )
    vectorstore = Chroma(persist_directory="./chroma_knowledge_base", embedding_function=embeddings)

    if vectorstore._collection.count() == 0:
        docs = [
            "If a user gets an 'Out of Memory' error on PostgreSQL, tell them to upgrade their RAM to 16GB.",
            "If a user reports a double charge, apologize and inform them a refund will be processed in 5-7 days."
        ]
        vectorstore.add_texts(docs)

    retriever = vectorstore.as_retriever(search_kwargs={"k": 1})
    relevant_docs = retriever.invoke(ticket_description)
    context = relevant_docs[0].page_content if relevant_docs else "No specific documentation found."

    llm = HuggingFaceEndpoint(
        repo_id="mistralai/Mistral-7B-Instruct-v0.2", 
        huggingfacehub_api_token=os.environ.get("LLM_API_KEY"), 
        temperature=0.3
    )
    template = """[INST] A customer submitted this issue: "{issue}"\n\nOfficial solution context: "{context}"\n\nWrite a polite, professional email explaining the solution based ONLY on the context provided. Do not hallucinate facts.[/INST]"""
    
    prompt = PromptTemplate(template=template, input_variables=["issue", "context"])
    chain = prompt | llm
    return chain.invoke({"issue": ticket_description, "context": context})

# --- 3. SQL Data Agent ---
def admin_chat_with_data(user_query):
    db_uri = "postgresql+psycopg2://postgres:postgres@db:5432/ticketdb"
    db = SQLDatabase.from_uri(db_uri, include_tables=['tickets_ticket']) 
    llm = HuggingFaceEndpoint(
        repo_id="mistralai/Mistral-7B-Instruct-v0.2", 
        huggingfacehub_api_token=os.environ.get("LLM_API_KEY"), 
        temperature=0.1
    )
    
    agent_executor = create_sql_agent(llm=llm, db=db, agent_type="zero-shot-react-description", verbose=True, handle_parsing_errors=True)
    
    try:
        return agent_executor.invoke({"input": user_query})['output']
    except Exception:
        return "I couldn't process that query right now. Please try rephrasing it."
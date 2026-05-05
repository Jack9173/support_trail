# Intelligent Support Operations Platform

A full-stack, enterprise-grade support ticket application featuring automated issue classification, AI-driven resolution drafting, and predictive sentiment analytics.

## Core Features
* **Intelligent Auto-Classification:** The ticket form features an AI-driven `onBlur` event that predicts category and priority. Includes a local fallback to ensure 100% uptime.
* **RAG Resolution Agent:** Integrates LangChain and ChromaDB to automatically draft email responses based on past resolved tickets.
* **Proactive Sentiment Triage:** Utilizes the VADER NLP library to intercept tickets before database insertion, automatically escalating furious users to 'Critical' priority.
* **Admin Chat-with-Data:** A LangChain SQL Agent that translates natural language questions into PostgreSQL queries for real-time dashboard analytics.
* **Pro Tier Gateway:** Razorpay JWT-secured checkout integration for premium support upgrades.

## Tech Stack
* **Frontend:** React, Vite, Axios, Tailwind/Neumorphic CSS
* **Backend:** Django REST Framework, PostgreSQL, SimpleJWT
* **AI Infrastructure:** LangChain, ChromaDB, Hugging Face API (Mistral-7B)
* **DevOps:** Docker, Docker Compose

## How to Run Locally

### 1. Environment Setup
Create a `.env` file in the root directory and add your API keys:
```text
LLM_API_KEY=hf_your_huggingface_token
RAZORPAY_KEY_ID=rzp_test_your_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
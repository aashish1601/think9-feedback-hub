# Think9 Autonomous Customer Feedback & Product Quality Hub

## 1. What is this code?
This application is an **Autonomous Customer Feedback & Product Quality Hub**. It is an AI-powered MVP (Minimum Viable Product) designed to help a large consumer company (Think9) that operates over 30+ different brands. 

Instead of having employees manually read thousands of reviews, emails, and tweets to find out if a product is broken, tastes bad, or if customers want a new flavor, this system automatically reads, understands, and groups the feedback. It acts as an AI "Quality Analyst", reading every piece of feedback and alerting human operators only when it finds something important.

## 2. How it works (The Data Flow)
The system is divided into a **Frontend** (React/Vite) where the user interacts with the data, and a **Backend** (Python/FastAPI) where the heavy lifting happens.

Here is the step-by-step journey of how data flows through the application:

1. **Ingestion (Upload)**: 
   The user drops a CSV file containing customer feedback (which includes columns like the text, brand, source, and date) into the frontend dashboard. The file is sent to the backend (`/api/upload` endpoint in `main.py`).

2. **AI Enrichment (`ai_service.py`)**: 
   The backend breaks the CSV rows into batches and sends them to Google's Gemini AI. The AI reads each review and extracts structured data out of the unstructured text:
   - **Issue Summary**: A short 3-5 word summary (e.g., "Crushed packaging").
   - **Topic**: The general category (e.g., Shipping, Taste).
   - **Severity & Urgency**: How dangerous or critical the issue is.
   - **Growth Opportunity**: It flags if the feedback contains a feature request (like "Please make a sugar-free version!").

3. **Generating Embeddings (`ai_service.py`)**:
   The text of each feedback is sent back to Gemini to generate an "Embedding". An embedding is a massive list of numbers (a vector) that represents the *semantic meaning* of the text. 

4. **Clustering (`analytics.py`)**:
   All these embeddings are stored in a Vector Database called **ChromaDB**. The system then uses a machine learning algorithm called **DBSCAN** to look at all the vectors and group the ones that are mathematically close to each other. Because they were clustered by their semantic meaning, reviews about "broken seals" and "package arrived open" will automatically group into the same cluster.

5. **Heuristics & Priority Scoring (`analytics.py`)**:
   Once grouped into clusters, the system runs some math to see how important the cluster is:
   - *Is it emerging?* (Are a lot of these from the last 7 days?)
   - *Is it cross-brand?* (Is this happening to both Brand A and Brand C?)
   - It then calculates a **Priority Score** (0-100) based on size, severity, and urgency.

6. **Insight Generation (RAG)**:
   For clusters that score high enough in priority, the system takes the actual feedback texts from that cluster and sends them *back* to Gemini. It asks Gemini to act as a Quality Analyst to generate a **Root-Cause Hypothesis** (e.g., "The glue used on the seals in the recent factory batch is defective") and a **Recommended Action** (e.g., "Recall the latest batch and inspect the sealing machine").

7. **Human-in-the-Loop**:
   The AI's recommendations are sent to the "Approvals" tab in the frontend, where a human operator can review the evidence and choose to "Approve" or "Reject" the AI's suggested action.

---

## 3. Why it works (The Tech Stack & Algorithms)

- **Google Gemini 2.5 Flash**: Chosen because it is incredibly fast and cheap, making it perfect for processing large batches of text asynchronously.
- **DBSCAN (Density-Based Spatial Clustering of Applications with Noise)**: This is a crucial algorithmic choice. Unlike other clustering algorithms (like K-Means) where you have to tell the computer *exactly how many categories exist beforehand*, DBSCAN figures it out on its own. It just looks for "dense areas" of data. This means if a completely new, never-before-seen issue occurs (e.g., a new product flaw), DBSCAN will naturally form a new cluster for it without human intervention.
- **ChromaDB**: A lightweight, local vector database perfectly suited for storing and quickly retrieving the AI embeddings.
- **RAG (Retrieval-Augmented Generation)**: By providing Gemini with the *exact* customer quotes when asking it to generate a hypothesis, it prevents the AI from "hallucinating" or making things up. The hypothesis is grounded in real data.

---

## 4. Why is this important? (The Business Value)

For a massive conglomerate like Think9 running 30+ brands, this application solves a multi-million dollar problem:

1. **Breaks Down Silos (Cross-Brand Insights)**: Normally, Brand A's team doesn't talk to Brand C's team. If both brands use the same shipping provider, and packages start getting crushed, no one realizes it's a systemic issue. Because this app puts all feedback into one vector space, it automatically detects and flags "Cross-Brand Issues."
2. **Speed to Resolution**: By flagging "Emerging Issues" (spikes in recent complaints) and calculating "Urgency Scores," dangerous situations (like plastic in food) are bubbled to the top immediately, rather than sitting in a customer service inbox for days.
3. **Finding Revenue Opportunities**: Customer feedback isn't just about complaints. By training the AI to flag "Growth Opportunities," the system automatically creates a pipeline of feature requests and flavor ideas that product managers can use to build things customers actually want to buy.
4. **Scale**: Humans cannot read 10,000 reviews a day efficiently. This system allows a single human operator to review the *summarized, prioritized insights* of 10,000 reviews in just a few minutes.

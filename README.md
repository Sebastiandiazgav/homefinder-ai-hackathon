# **HomeFinder AI 🤖🏡**
**Your Real Estate Agent with AI. Find the home of your dreams.**

HomeFinder AI is a project developed for the **Sensay & Connect Hackathon**. It demonstrates how Sensay's AI agent platform can be used to create next-generation conversational experiences in the real estate sector.

Our agent, "Alex," goes beyond a simple chatbot. He is an empathetic and proactive assistant designed to understand customers' emotional and lifestyle needs, turning the property search into a personalized and human experience.
### **✨ Key Features (Our "Wow Factors")**
We have implemented several advanced features to demonstrate the true potential of conversational AI, directly targeting the criteria of **Innovation, User Experience, and Real Impact**.

- **Dynamic Personality:** Alex subtly adapts its tone and approach (informative, artistic, sophisticated) based on the property the customer is interested in, offering a truly personalized interaction.
- **Lead Scoring and Summary for Agents:** With a single click, Alex analyzes the entire conversation and generates an executive summary for the human real estate agent, including the customer's key points, properties of interest, and a lead score (Hot, Warm, Cold). This transforms the bot into a powerful sales tool.
- **Multilingual Interface (ES/EN):** The interface allows for easy language switching, making the platform accessible to an international market, a key requirement in the global real estate industry.
- **Interactive Virtual Tours:** Instead of just sending a link, Alex invites the user into a guided conversation while watching the video tour, offering additional details on the fly. The links are fully clickable.
- **Enriched Local Knowledge:** Alex not only knows the properties, but also their surroundings. It can answer questions about nearby cafes, parks, markets, and other points of interest, selling a complete lifestyle.
- **Modern and Professional Interface:** We've built a user interface with a dark, elegant, and tech-inspired theme that reflects the innovative nature of the project.
### **🛠️ How It Works (Technology Stack)**
- **Front-End:** Next.js with TypeScript and Tailwind CSS (including the Typography plugin).
- **Conversational AI:** Powered 100% by the **Sensay API**.
- **Agent Logic:** "Alex's" personality, knowledge, and advanced skills are managed through advanced "Prompt Engineering" sent to the Sensay API systemMessage and completions.
### **🚀 How to Run the Project Locally**
To allow judges to test our application, follow these steps:

1. **Clone the Repository:**

git clone [REPOSITORY URL HERE]

cd chat_client_sample

1. **Install Dependencies:**

npm install

1. **Configure the API Key:**
1. Create a file called .env.local in the project root.
1. Add your Sensay API Key as follows:

NEXT\_PUBLIC\_SENSAY\_API\_KEY=your\_secret\_key\_here

1. **Run the Application:**

npm run dev

1. Open your browser and go to http://localhost:3000.
### **🧠 Smart Use of the Sensay Platform**
This project was designed to maximize the use of Sensay's API features:

- **Replica Creation and Management (/v1/replicas):** We created and configured our agent "Alex" programmatically, defining its core personality through the systemMessage.
- **Knowledge Base (/v1/training):** We trained Alex with a detailed property portfolio, including features, prices, and neighborhood data.
- **Completions (/v1/chat/completions):** This is the heart of our application. We use it not only for standard conversations but also for complex tasks such as summary generation and dynamic personality simulation, using the skip_chat_history parameter for back-end tasks.
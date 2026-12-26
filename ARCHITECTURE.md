\# Krikbuzz Live – Architecture



\## 1. Project Overview



Krikbuzz Live is an AI-powered live cricket match centre. It provides live scores, ball-by-ball updates, match predictions, leaderboard, fan chat, and AI-powered match insights.



\## 2. Technology Stack



\- Frontend: React, Vite

\- Backend: Node.js, Express.js

\- Database: MongoDB with Mongoose

\- Realtime: Socket.IO and WebSocket

\- Authentication: JWT

\- AI Integration: Gemini API



\## 3. System Architecture



```mermaid

flowchart TD

&#x20;   A\[User / Browser] --> B\[React Frontend]

&#x20;   B --> C\[Express REST API]

&#x20;   B <--> D\[Realtime Server]

&#x20;   C --> E\[JWT Authentication]

&#x20;   C --> F\[MongoDB]

&#x20;   D --> F

&#x20;   G\[Cricket Simulator] --> F

&#x20;   F --> H\[AI Service]

&#x20;   H --> C

```



\## 4. Main Modules



\### Frontend

\- Scoreboard

\- Ball Feed

\- Predictions

\- Leaderboard

\- Fan Chat

\- Ask Match



\### Backend

\- Authentication and authorization

\- Match APIs

\- Ball-by-ball data

\- Prediction scoring

\- Chat and moderation

\- AI commentary and match questions

\- Realtime updates



\## 5. Data Model



The application uses MongoDB collections:



| Collection | Purpose |

|---|---|

| User | User accounts and authentication |

| Match | Match information |

| Ball | Ball-by-ball match events |

| Prediction | User predictions and scores |

| Chat | Fan chat messages |



\## 6. Realtime Data Flow



1\. The cricket simulator generates ball events.

2\. Ball events are stored in MongoDB.

3\. The realtime server broadcasts updates to connected clients.

4\. The frontend updates the scoreboard and ball feed.

5\. Clients can reconnect and request missed events using sequence numbers.



\## 7. AI Integration



Gemini integration supports AI-powered commentary and match questions. Match-related answers should use stored match information. A fallback mechanism can be used when the AI provider is unavailable, if configured in the application.



\## 8. Security



\- JWT-based authentication.

\- Environment variables for secrets and API keys.

\- Password hashing.

\- Protected API routes.

\- Input validation and chat moderation.



\## 9. Trade-offs



\- MongoDB provides flexible storage for match events and user data.

\- WebSockets support real-time updates.

\- A simulator provides continuous demo match data without depending on an external live cricket feed.

\- A free hosting plan helps reduce deployment cost but may introduce cold starts and resource limits.



\## 10. Future Improvements



\- Redis-based scaling.

\- Improved realtime performance for large audiences.

\- Push notifications.

\- Progressive Web App support.

\- Better analytics and match summaries.


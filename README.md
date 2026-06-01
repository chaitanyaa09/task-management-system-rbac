# TaskFlow | Task Management System

TaskFlow is a complete, production-ready, full-stack Task Management System designed for developers to manage tasks and roles efficiently. Built using a modern and secure Node.js/Express backend paired with an interactive, responsive React.js (Vite) frontend styled with **TailwindCSS v4**.

---

## ⚡ Features

### 🔒 Core Security
* **JWT-Based Authentication**: Secure stateless authentication using JSON Web Tokens.
* **Password Hashing**: Dynamic salting and hashing using `bcryptjs`.
* **Security Headers**: Standard security headers integrated using `helmet`.
* **CORS Management**: Fully configured Cross-Origin Resource Sharing.
* **Rate Limiting**: Request rate limiting to prevent Brute Force and DDoS attacks.
* **Input Validation & Sanitization**: Strict route validation using `express-validator` to prevent SQL/NoSQL injections.

### 🛡️ Role-Based Access Control (RBAC)
* **Standard User**: Can create tasks, and view, update, or delete only their own tasks.
* **Administrator**: Has complete overview control:
  * View all tasks created by all users.
  * Delete any task from the system.
  * Access a secure Admin User Directory displaying all registered users.

### 📋 Interactive Task Management
* **Vibrant Modern Dashboard**: Interactive UI featuring glassmorphic effects, modern typography (Outfit and Inter), and status-specific accent indicators.
* **Real-time Search & Filter**: Instant client-side search by title/description and status filters (`All`, `Pending`, `In Progress`, `Completed`).
* **Interactive Dialogs**: Smooth modals to add and edit tasks.
* **API Health Check**: Dedicated status monitor endpoint.
* **Seed Admin Script**: Command line tool to quickly bootstrap default administrative credentials.

---

## 🛠️ Tech Stack

* **Backend**: Node.js, Express.js, MongoDB Atlas (Mongoose ODM)
* **Frontend**: React.js, Vite, TailwindCSS v4, Axios, Lucide React
* **Documentation**: Swagger UI, Swagger JSDoc, Postman Collection
* **Containerization**: Docker, Docker Compose
* **Logging**: Winston logger (structured file and console logs)

---

## ⚙️ Environment Variables

Create a `.env` file inside the `/backend` folder matching the template below:

```ini
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
# Replace with your MongoDB Atlas URI or use local mongodb container
MONGO_URI=mongodb://127.0.0.1:27017/task_management_system

# JWT Authentication
JWT_SECRET=super_secret_jwt_key_change_me_in_production
JWT_EXPIRES_IN=24h

# Default Admin Seed Credentials
ADMIN_NAME=Default Admin
ADMIN_EMAIL=admin@taskmanager.com
ADMIN_PASSWORD=AdminSecurePassword123
```

---

## 🚀 Getting Started

### Prerequisites
* **Node.js** (v18 or higher)
* **MongoDB** (running locally or a MongoDB Atlas account)
* **Docker** & **Docker Compose** (optional)

---

### Option A: Local Development Setup

#### 1. Clone the project and configure variables
Create `backend/.env` according to the template in `.env.example`.

#### 2. Run the Backend API
```bash
cd backend
npm install
# Seed the default admin user
npm run seed:admin
# Start development server with nodemon
npm run dev
```
The backend server runs on: `http://localhost:5000`

#### 3. Run the Frontend Client
```bash
cd ../frontend
npm install
# Start development server
npm run dev
```
The frontend client runs on: `http://localhost:3000`

---

### Option B: Docker Compose Setup (Single Command)

We support complete multi-container orchestration out of the box. Running Docker Compose automatically builds and spins up the **MongoDB database, Express API server, and React Nginx proxy client**.

From the root project directory, execute:
```bash
docker-compose up --build
```

Access the applications at:
* **Frontend Application**: `http://localhost:3000`
* **Backend API Docs**: `http://localhost:5000/api-docs`

To stop the containers:
```bash
docker-compose down -v
```

---

## 📖 API Documentation

### Interactive Swagger Docs
When the backend is running, visit:
👉 **[http://localhost:5000/api-docs](http://localhost:5000/api-docs)**

This provides full endpoint schema definitions, example requests, response schemas, and an interactive "Try it out" feature with bearer authorization.

### Key API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| **GET** | `/api/v1/health` | Public | API Health Check |
| **POST** | `/api/v1/auth/register` | Public | Register new user account |
| **POST** | `/api/v1/auth/login` | Public | Sign in and retrieve JWT token |
| **GET** | `/api/v1/auth/users` | Admin Only | View registry of all users |
| **GET** | `/api/v1/tasks` | Private | Retrieve tasks (User gets own, Admin gets all) |
| **POST** | `/api/v1/tasks` | Private | Create a new task |
| **GET** | `/api/v1/tasks/:id` | Private | Retrieve single task details (Owner or Admin) |
| **PUT** | `/api/v1/tasks/:id` | Private | Update task properties (Owner or Admin) |
| **DELETE** | `/api/v1/tasks/:id` | Private | Remove task from system (Owner or Admin) |

### Postman Integration
An API collection is exported in the root directory:
📂 `task_management_system.postman_collection.json`

Import this file directly into Postman. It includes preconfigured scripts to automatically extract and populate the `{{token}}` variable upon executing the Register/Login requests.

---

## 🌐 Render Deployment Configuration

This repository includes a `render.yaml` configuration for quick blueprints deployment on Render:

1. Connect your GitHub repository to Render.
2. Render will automatically detect the `render.yaml` file.
3. Set your custom environment variables (`MONGO_URI` representing your MongoDB Atlas cluster URI) in the Render dashboard.
4. Render will deploy:
   * **Backend Web Service**: Hosting your Node API.
   * **Frontend Static Site**: Building your React assets and serving them.

---

## 📈 Scalability Notes

For high-traffic, production-grade workloads, the system is designed to adapt to the following horizontal and vertical scalability modifications:

```mermaid
graph TD
    Client[Web Clients] -->|HTTPS| LB[Load Balancer / Nginx]
    LB -->|Round Robin| API1[Express API Instance 1]
    LB -->|Round Robin| API2[Express API Instance 2]
    
    API1 -->|Read/Write Cache| Redis[(Redis Cluster)]
    API2 -->|Read/Write Cache| Redis
    
    API1 -->|Write DB Logs| Mongo[(MongoDB Atlas Replica Set)]
    API2 -->|Write DB Logs| Mongo
    
    API1 -->|Publish Event| MQ[Message Queue RabbitMQ]
    MQ -->|Consume Event| Worker[Email / Analytics Worker]
```

### 1. Redis Caching
* **Implementation**: Insert a Redis cache layer in front of the MongoDB cluster.
* **Benefit**: Cache read-intensive operations like `GET /api/v1/tasks` for active dashboards. Evict or update the cache key when a task is updated or deleted. This significantly lowers database read loads and decreases latency down to sub-milliseconds.

### 2. Message Queues (RabbitMQ / Apache Kafka)
* **Implementation**: Offload heavy asynchronous tasks to a message broker.
* **Benefit**: Operations such as sending registration confirmation emails, log processing, and task notifications can be pushed as messages. Worker threads consume these messages in the background, keeping the primary API loop highly responsive.

### 3. Load Balancing & Clustering
* **Implementation**: Use Nginx or HAProxy as a reverse proxy load balancer running in front of multiple instances of the Express service. Use Node.js `cluster` module locally or PM2 runtime manager in production.
* **Benefit**: Distributes incoming HTTP request traffic across multiple processes or server nodes, guaranteeing zero downtime and scaling system throughput.

### 4. Microservices Architecture
* **Implementation**: Split the monolith codebase into separate vertical domains:
  * **Auth Service**: Manages user registration, tokens, and authorization.
  * **Task Service**: Performs CRUD task operations.
  * **Notification Service**: Handles emailing and websocket alerts.
* **Benefit**: Allows individual teams to develop, deploy, and scale specific components independently without risking the stability of the entire system.

### 5. Kubernetes (K8s) Deployment
* **Implementation**: Build containerized images (using the provided Dockerfiles), write Kubernetes Deployment and Service manifests, and configure horizontal pod autoscaling (HPA).
* **Benefit**: Automatically scales the backend container count up and down dynamically depending on CPU and memory limits.

### 6. Centralized Logging
* **Implementation**: Pipe Winston logger logs to a centralized ELK stack (Elasticsearch, Logstash, Kibana) or cloud services like Datadog/Grafana Loki.
* **Benefit**: Allows querying and analyzing error alerts, debugging performance issues, and visualizing traffic logs across multiple backend servers in a single hub.
